import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { UsuarioSesionEntity } from '../infrastructure/db/entities/usuario-sesion.entity';

export interface LoginResult {
  access_token: string;
  token_type: 'Bearer';
  expires_in: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(UsuarioSesionEntity) private readonly sesiones: Repository<UsuarioSesionEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async login(usuario: string, clave: string, ip: string): Promise<LoginResult> {
    const usuarioEncontrado = await this.usuarios.findOne({
      where: { usuario, activo: true },
    });

    if (!usuarioEncontrado || !(await bcrypt.compare(clave, usuarioEncontrado.clave))) {
      throw new UnauthorizedException('Usuario o clave inválidos');
    }

    const expiresIn = process.env.JWT_EXPIRES_IN ?? '1h';
    const accessToken = await this.jwtService.signAsync({
      sub: usuarioEncontrado.id,
      usuario: usuarioEncontrado.usuario,
      nombre: usuarioEncontrado.nombre,
      correo: usuarioEncontrado.correo,
    });

    await this.sesiones.save(this.sesiones.create({
      id_usuario: usuarioEncontrado.id,
      ip: ip.slice(0, 255),
      token: accessToken,
    }));

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: expiresIn,
    };
  }
}
