import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { UsuarioSesionEntity } from '../infrastructure/db/entities/usuario-sesion.entity';

export interface JwtPayload {
  sub: number;
  usuario: string;
  nombre: string;
  correo: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(UsuarioSesionEntity) private readonly sesiones: Repository<UsuarioSesionEntity>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { usuario?: JwtPayload }>();
    const authorization = request.headers.authorization;
    const [tipo, token] = authorization?.split(' ') ?? [];

    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    let usuario: JwtPayload;
    try {
      usuario = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
    if (!Number.isSafeInteger(usuario.sub) || usuario.sub < 1 ||
        !(await this.sesiones.existsBy({ id_usuario: usuario.sub, token, activa: true }))) {
      throw new UnauthorizedException('Sesión inválida o finalizada');
    }
    request.usuario = usuario;
    return true;
  }
}
