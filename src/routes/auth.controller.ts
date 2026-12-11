import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { AuthService, LoginResult } from '../auth/auth.service';
import { LoginDto } from '../auth/dto/login.dto';
import { ApiAuth, ApiLogin, ApiSolicitarRecuperacion, ApiConfirmarRecuperacion } from '../swagger/auth.swagger';
import { ConfirmarRecuperacionDto, SolicitarRecuperacionDto } from '../auth/dto/recuperar-clave.dto';
import { RecuperacionService } from '../auth/recuperacion.service';

@Controller('general/auth')
@ApiAuth()
export class AuthController {
  constructor(private readonly authService: AuthService, private readonly recuperacion: RecuperacionService) {}

  @Post('recuperacion')
  @HttpCode(HttpStatus.OK)
  @ApiSolicitarRecuperacion()
  async solicitarRecuperacion(@Body() dto: SolicitarRecuperacionDto): Promise<{ mensaje: string }> {
    await this.recuperacion.solicitar(dto.correo);
    return { mensaje: 'Si el correo corresponde a un usuario activo, recibirá un código de seguridad.' };
  }

  @Post('recuperacion/confirmar')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiConfirmarRecuperacion()
  confirmarRecuperacion(@Body() dto: ConfirmarRecuperacionDto): Promise<void> {
    return this.recuperacion.confirmar(dto.correo, dto.codigo_seguridad, dto.clave_nueva);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiLogin()
  login(@Body() dto: LoginDto, @Req() request: Request): Promise<LoginResult> {
    const forwarded = request.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : Array.isArray(forwarded)
        ? forwarded[0] ?? ''
        : request.ip ?? request.socket.remoteAddress ?? '';
    return this.authService.login(dto.usuario, dto.clave, ip);
  }

}
