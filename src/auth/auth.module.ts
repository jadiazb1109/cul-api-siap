import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { StringValue } from 'ms';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { UsuarioSesionEntity } from '../infrastructure/db/entities/usuario-sesion.entity';
import { AuthController } from '../routes/auth.controller';
import { UsuarioActualController } from '../routes/usuario-actual.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RecuperacionService } from './recuperacion.service';
import { CorreoService } from '../infrastructure/mail/correo.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioEntity, UsuarioSesionEntity]),
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'siap-development-secret',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN ?? '1h') as StringValue },
    }),
  ],
  controllers: [AuthController, UsuarioActualController],
  providers: [AuthService, JwtAuthGuard, RecuperacionService, CorreoService],
  exports: [JwtModule, JwtAuthGuard, TypeOrmModule],
})
export class AuthModule {}
