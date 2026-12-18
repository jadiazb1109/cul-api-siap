import { BadGatewayException, BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CorreoService } from '../infrastructure/mail/correo.service';

export interface DatosUsuario {
  usuario: string;
  nombre: string;
  correo: string;
  activo?: boolean;
}

export interface DatosActualizarUsuario {
  usuario?: string;
  nombre?: string;
  correo?: string;
  activo?: boolean;
}

export function generarClaveTemporal(): string {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let clave: string;
  do {
    clave = Array.from({ length: 24 }, () => caracteres[randomInt(caracteres.length)]).join('');
  } while (!/[A-Z]/.test(clave) || !/[a-z]/.test(clave) || !/[0-9]/.test(clave));
  return clave;
}

@Injectable()
export class UsuariosUseCase {
  private readonly logger = new Logger(UsuariosUseCase.name);

  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    private readonly correo: CorreoService,
  ) {}

  listar(): Promise<UsuarioEntity[]> {
    return this.usuarios.find({ order: { id: 'ASC' } });
  }

  listarActivos(): Promise<UsuarioEntity[]> {
    return this.usuarios.find({ where: { activo: true }, order: { id: 'ASC' } });
  }

  async buscar(id: number): Promise<UsuarioEntity> {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');
    return usuario;
  }

  async crear(datos: DatosUsuario): Promise<{ usuario: UsuarioEntity; correo_enviado: boolean }> {
    const clave = generarClaveTemporal();
    let correoAceptado = false;
    try {
      return await this.usuarios.manager.transaction(async manager => {
        const plantilla = await this.correo.cargarNotificacionUsuario('usuario_creado', manager);
        if (!plantilla) throw new BadRequestException('La notificación de creación de usuario está inactiva. No se creó el usuario.');
        const claveHash = await bcrypt.hash(clave, 12);
        const usuario = await manager.save(UsuarioEntity, manager.create(UsuarioEntity, {
          ...datos,
          clave: claveHash,
          activo: datos.activo ?? true,
        }));
        try {
          await this.correo.enviarBienvenida(usuario.correo, usuario.nombre, usuario.usuario, clave, plantilla);
        } catch (error) {
          this.registrarFalloCorreo('bienvenida', error);
          return { usuario, correo_enviado: false };
        }
        correoAceptado = true;
        return { usuario, correo_enviado: true };
      });
    } catch (error) {
      if (correoAceptado) {
        this.logger.error('El correo de bienvenida fue aceptado, pero no se confirmó la creación del usuario');
        throw new InternalServerErrorException('El correo pudo enviarse, pero la creación no se confirmó. Verifique antes de intentar nuevamente.');
      }
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async restablecerClave(id: number, usuarioActualId: number): Promise<void> {
    if (!Number.isSafeInteger(usuarioActualId) || usuarioActualId < 1) {
      throw new UnauthorizedException('No se pudo identificar al usuario de la sesión');
    }
    if (id === usuarioActualId) {
      throw new ForbiddenException('No puede restablecer la contraseña de su propio usuario.');
    }
    let correoAceptado = false;
    try {
      await this.usuarios.manager.transaction(async (manager) => {
        const usuario = await manager.findOne(UsuarioEntity, {
          where: { id },
          lock: { mode: 'pessimistic_write' },
        });
        if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');
        const plantilla = await this.correo.cargarNotificacionUsuario('usuario_clave_restablecida', manager);
        if (!plantilla) throw new BadRequestException('La notificación de restablecimiento está inactiva. La contraseña anterior no fue modificada.');

        const clave = generarClaveTemporal();
        const claveHash = await bcrypt.hash(clave, 12);
        await manager.update(UsuarioEntity, id, {
          clave: claveHash, codigo_recuperacion: null, codigo_recuperacion_expira_at: null,
        });
        try {
          await this.correo.enviarRestablecimiento(usuario.correo, usuario.nombre, usuario.usuario, clave, plantilla);
        } catch (error) {
          this.registrarFalloCorreo('restablecimiento', error);
          throw new BadGatewayException('No se pudo enviar el correo. La contraseña anterior no fue modificada.');
        }
        correoAceptado = true;
      });
    } catch (error) {
      if (correoAceptado) {
        this.logger.error('El correo de restablecimiento fue aceptado, pero no se confirmó el cambio de contraseña');
        throw new InternalServerErrorException('El correo pudo enviarse, pero el cambio no se confirmó. Intente nuevamente.');
      }
      throw error;
    }
  }

  async actualizar(id: number, datos: DatosActualizarUsuario): Promise<UsuarioEntity> {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');

    try {
      await this.usuarios.update(id, datos);
      const actualizado = await this.usuarios.findOneBy({ id });
      if (!actualizado) throw new RecursoNoEncontradoError('Usuario no encontrado');
      return actualizado;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un usuario con ese usuario o correo');
    }
  }

  private registrarFalloCorreo(tipo: string, error: unknown): void {
    const codigo = error !== null && typeof error === 'object' && 'code' in error
      && typeof error.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code)
      ? ` (${error.code})` : '';
    this.logger.error(`No se pudo enviar el correo de ${tipo}${codigo}`);
  }
}
