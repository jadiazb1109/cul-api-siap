import { BadGatewayException, BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { EntityManager, In, QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CargoEntity } from '../infrastructure/db/entities/cargo.entity';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { CorreoService } from '../infrastructure/mail/correo.service';

export interface DatosUsuario {
  usuario: string;
  nombre: string;
  correo: string;
  activo?: boolean;
  cargo_id?: number | null;
}

export interface DatosActualizarUsuario {
  usuario?: string;
  nombre?: string;
  correo?: string;
  activo?: boolean;
  cargo_id?: number | null;
}

export type UsuarioConCargo = UsuarioEntity & {
  cargo_id: number | null;
  cargo: string | null;
  cargo_activo: boolean | null;
};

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

  async listar(): Promise<UsuarioConCargo[]> {
    return this.conCargos(await this.usuarios.find({ order: { id: 'ASC' } }));
  }

  async listarActivos(): Promise<UsuarioConCargo[]> {
    return this.conCargos(await this.usuarios.find({ where: { activo: true }, order: { id: 'ASC' } }));
  }

  async buscar(id: number): Promise<UsuarioConCargo> {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');
    return (await this.conCargos([usuario]))[0];
  }

  listarCargosActivos(): Promise<CargoEntity[]> {
    return this.usuarios.manager.find(CargoEntity, {
      where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' },
    });
  }

  async crear(datos: DatosUsuario): Promise<{ usuario: UsuarioConCargo; correo_enviado: boolean }> {
    const clave = generarClaveTemporal();
    let correoAceptado = false;
    const { cargo_id, ...datosUsuario } = datos;
    try {
      return await this.usuarios.manager.transaction(async manager => {
        const plantilla = await this.correo.cargarNotificacionUsuario('usuario_creado', manager);
        if (!plantilla) throw new BadRequestException('La notificación de creación de usuario está inactiva. No se creó el usuario.');
        const claveHash = await bcrypt.hash(clave, 12);
        const usuario = await manager.save(UsuarioEntity, manager.create(UsuarioEntity, {
          ...datosUsuario,
          clave: claveHash,
          activo: datos.activo ?? true,
        }));
        await this.asignarCargo(manager, usuario.id, cargo_id);
        const [usuarioConCargo] = await this.conCargos([usuario], manager);
        try {
          await this.correo.enviarBienvenida(usuario.correo, usuario.nombre, usuario.usuario, clave, plantilla);
        } catch (error) {
          this.registrarFalloCorreo('bienvenida', error);
          return { usuario: usuarioConCargo, correo_enviado: false };
        }
        correoAceptado = true;
        return { usuario: usuarioConCargo, correo_enviado: true };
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

  async actualizar(id: number, datos: DatosActualizarUsuario): Promise<UsuarioConCargo> {
    const { cargo_id, ...datosUsuario } = datos;
    try {
      return await this.usuarios.manager.transaction(async manager => {
        const usuario = await manager.findOne(UsuarioEntity, {
          where: { id }, lock: { mode: 'pessimistic_write' },
        });
        if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');
        if (Object.keys(datosUsuario).length) await manager.update(UsuarioEntity, id, datosUsuario);
        await this.asignarCargo(manager, id, cargo_id);
        const actualizado = await manager.findOneByOrFail(UsuarioEntity, { id });
        return (await this.conCargos([actualizado], manager))[0];
      });
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private async conCargos(usuarios: UsuarioEntity[], manager = this.usuarios.manager): Promise<UsuarioConCargo[]> {
    if (!usuarios.length) return [];
    const profesionales = await manager.find(ProfesionalEntity, {
      where: { usuario_id: In(usuarios.map(usuario => usuario.id)), activo: true },
      relations: { cargo: true },
    });
    const porUsuario = new Map(profesionales.map(profesional => [profesional.usuario_id, profesional]));
    return usuarios.map(usuario => {
      const profesional = porUsuario.get(usuario.id);
      return Object.assign(usuario, {
        cargo_id: profesional?.cargo_id ?? null,
        cargo: profesional?.cargo.descripcion ?? null,
        cargo_activo: profesional?.cargo.activo ?? null,
      });
    });
  }

  private async asignarCargo(manager: EntityManager, usuarioId: number, cargoId: number | null | undefined): Promise<void> {
    if (cargoId === undefined) return;
    if (cargoId === null) {
      await manager.update(ProfesionalEntity, { usuario_id: usuarioId, activo: true }, { activo: false });
      return;
    }
    const cargo = await manager.findOne(CargoEntity, {
      where: { id: cargoId, activo: true }, lock: { mode: 'pessimistic_read' },
    });
    if (!cargo) throw new BadRequestException('El cargo seleccionado no existe o está inactivo.');
    const profesional = await manager.findOneBy(ProfesionalEntity, { usuario_id: usuarioId });
    if (profesional) {
      await manager.update(ProfesionalEntity, profesional.id, { cargo_id: cargo.id, activo: true });
    } else {
      await manager.insert(ProfesionalEntity, { usuario_id: usuarioId, cargo_id: cargo.id, activo: true });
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
