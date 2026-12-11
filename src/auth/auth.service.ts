import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { CargoEntity } from '../infrastructure/db/entities/cargo.entity';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { UsuarioSesionEntity } from '../infrastructure/db/entities/usuario-sesion.entity';

export interface LoginResult {
  access_token: string;
  token_type: 'Bearer';
  expires_in: string;
  tema_dx: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async login(usuario: string, clave: string, ip: string): Promise<LoginResult> {
    return this.usuarios.manager.transaction(async manager => {
      const usuariosEncontrados = await manager.createQueryBuilder(UsuarioEntity, 'usuario')
        .where('LOWER(usuario.usuario) = LOWER(:usuario)', { usuario })
        .andWhere('usuario.activo = :activo', { activo: true })
        .orderBy('usuario.id', 'ASC')
        .limit(2)
        .setLock('pessimistic_write')
        .getMany();
      if (usuariosEncontrados.length > 1) {
        this.logger.warn('Inicio de sesión rechazado: existen usuarios activos que solo difieren en mayúsculas');
        throw new UnauthorizedException('Usuario o clave inválidos');
      }
      const usuarioEncontrado = usuariosEncontrados[0];

      if (!usuarioEncontrado || !(await bcrypt.compare(clave, usuarioEncontrado.clave))) {
        throw new UnauthorizedException('Usuario o clave inválidos');
      }

      const accessToken = await this.jwtService.signAsync({
        sub: usuarioEncontrado.id,
        usuario: usuarioEncontrado.usuario,
        nombre: usuarioEncontrado.nombre,
        correo: usuarioEncontrado.correo,
        jti: randomUUID(),
      });

      await manager.save(UsuarioSesionEntity, manager.create(UsuarioSesionEntity, {
        id_usuario: usuarioEncontrado.id,
        ip: ip.slice(0, 255),
        token: accessToken,
      }));

      return {
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: process.env.JWT_EXPIRES_IN ?? '1h',
        tema_dx: usuarioEncontrado.tema_dx,
      };
    });
  }

  async cambiarClave(usuarioId: number, claveActual: string, claveNueva: string): Promise<void> {
    if (Buffer.byteLength(claveNueva, 'utf8') > 72) {
      throw new BadRequestException('La contraseña nueva no puede superar 72 bytes UTF-8.');
    }

    await this.usuarios.manager.transaction(async manager => {
      const usuario = await manager.findOne(UsuarioEntity, {
        where: { id: usuarioId, activo: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!usuario) throw new UnauthorizedException('Usuario no encontrado o inactivo');
      if (!(await bcrypt.compare(claveActual, usuario.clave))) {
        throw new BadRequestException('La contraseña actual es incorrecta.');
      }
      if (await bcrypt.compare(claveNueva, usuario.clave)) {
        throw new BadRequestException('La contraseña nueva debe ser diferente a la actual.');
      }
      const clave = await bcrypt.hash(claveNueva, 12);
      await manager.update(UsuarioEntity, { id: usuarioId }, {
        clave, codigo_recuperacion: null, codigo_recuperacion_expira_at: null,
      });
      await manager.update(UsuarioSesionEntity, { id_usuario: usuarioId, activa: true }, { activa: false });
    });
  }

  async obtenerTema(usuarioId: number): Promise<{ tema_dx: string | null }> {
    const usuario = await this.usuarios.findOne({
      where: { id: usuarioId, activo: true },
      select: { id: true, tema_dx: true },
    });
    if (!usuario) throw new UnauthorizedException('Usuario no encontrado o inactivo');
    return { tema_dx: usuario.tema_dx };
  }

  async obtenerCargo(usuarioId: number): Promise<{ cargo: string | null }> {
    const usuario = await this.usuarios.createQueryBuilder('usuario')
      .leftJoin(ProfesionalEntity, 'profesional', 'profesional.usuario_id = usuario.id AND profesional.activo = :profesionalActivo', { profesionalActivo: true })
      .leftJoin(CargoEntity, 'cargo', 'cargo.id = profesional.cargo_id')
      .select('cargo.descripcion', 'cargo')
      .where('usuario.id = :usuarioId AND usuario.activo = :activo', { usuarioId, activo: true })
      .getRawOne<{ cargo: string | null }>();
    if (!usuario) throw new UnauthorizedException('Usuario no encontrado o inactivo');
    return usuario;
  }

  async actualizarTema(usuarioId: number, tema: string): Promise<{ tema_dx: string }> {
    const resultado = await this.usuarios.update({ id: usuarioId, activo: true }, { tema_dx: tema });
    if (!resultado.affected) throw new UnauthorizedException('Usuario no encontrado o inactivo');
    return { tema_dx: tema };
  }
}
