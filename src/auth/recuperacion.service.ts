import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { EntityManager, Repository } from 'typeorm';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { UsuarioSesionEntity } from '../infrastructure/db/entities/usuario-sesion.entity';
import { CorreoService } from '../infrastructure/mail/correo.service';

const VIGENCIA_MS = 15 * 60 * 1000;

@Injectable()
export class RecuperacionService {
  private readonly logger = new Logger(RecuperacionService.name);

  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    private readonly correo: CorreoService,
  ) {}

  private async buscarUsuario(manager: EntityManager, correo: string): Promise<UsuarioEntity | null> {
    const usuarios = await manager.createQueryBuilder(UsuarioEntity, 'usuario')
      .where('UPPER(usuario.correo) = UPPER(:correo)', { correo })
      .andWhere('usuario.activo = :activo', { activo: true })
      .orderBy('usuario.id', 'ASC')
      .take(2)
      .setLock('pessimistic_write')
      .getMany();
    if (usuarios.length > 1) {
      this.logger.warn('Recuperación rechazada: existen correos activos que solo difieren en mayúsculas.');
      return null;
    }
    return usuarios[0] ?? null;
  }

  async solicitar(correo: string): Promise<void> {
    const codigo = randomInt(1000000).toString().padStart(6, '0');
    const hash = await bcrypt.hash(codigo, 12);
    const destinatario = await this.usuarios.manager.transaction(async manager => {
      const usuario = await this.buscarUsuario(manager, correo);
      if (!usuario || (usuario.codigo_recuperacion_expira_at &&
          usuario.codigo_recuperacion_expira_at.getTime() > Date.now())) return null;
      await manager.update(UsuarioEntity, usuario.id, {
        codigo_recuperacion: hash,
        codigo_recuperacion_expira_at: new Date(Date.now() + VIGENCIA_MS),
      });
      return { id: usuario.id, correo: usuario.correo };
    });
    if (destinatario) void this.enviar(destinatario.id, destinatario.correo, codigo, hash);
  }

  private async enviar(id: number, correo: string, codigo: string, hash: string): Promise<void> {
    try {
      await this.correo.enviarCodigoRecuperacion(correo, codigo);
    } catch (error) {
      this.logger.error('No se pudo enviar el código de recuperación.');
      try {
        await this.usuarios.update({ id, codigo_recuperacion: hash }, {
          codigo_recuperacion: null, codigo_recuperacion_expira_at: null,
        });
      } catch (cleanupError) {
        this.logger.error('No se pudo invalidar el código de recuperación tras el fallo de correo.');
      }
    }
  }

  async confirmar(correo: string, codigo: string, claveNueva: string): Promise<void> {
    if (Buffer.byteLength(claveNueva, 'utf8') > 72) {
      throw new BadRequestException('La contraseña nueva no puede superar 72 bytes UTF-8.');
    }
    const valido = await this.usuarios.manager.transaction(async manager => {
      const usuario = await this.buscarUsuario(manager, correo);
      const vigente = usuario?.codigo_recuperacion && usuario.codigo_recuperacion_expira_at &&
        usuario.codigo_recuperacion_expira_at.getTime() > Date.now();
      if (!usuario || !vigente) {
        await bcrypt.hash(codigo, 12);
        return false;
      }
      if (!(await bcrypt.compare(codigo, usuario.codigo_recuperacion!))) {
        return false;
      }
      const clave = await bcrypt.hash(claveNueva, 12);
      await manager.update(UsuarioEntity, usuario.id, {
        clave, codigo_recuperacion: null, codigo_recuperacion_expira_at: null,
      });
      await manager.update(UsuarioSesionEntity, { usuario_id: usuario.id, activa: true }, { activa: false });
      return true;
    });
    if (!valido) throw new BadRequestException('El código es inválido o expiró.');
  }
}
