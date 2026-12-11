import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthService, LoginResult } from '../auth/auth.service';
import { LoginDto } from '../auth/dto/login.dto';
import { ApiAuth, ApiLogin, ApiObtenerTema, ApiActualizarTema, ApiCambiarClave, ApiSolicitarRecuperacion, ApiConfirmarRecuperacion } from '../swagger/auth.swagger';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { TemaDto } from '../auth/dto/tema.dto';
import { CambiarClaveDto } from '../auth/dto/cambiar-clave.dto';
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

  @Get('tema')
  @UseGuards(JwtAuthGuard)
  @ApiObtenerTema()
  obtenerTema(@Req() request: Request & { usuario: JwtPayload }): Promise<{ tema_dx: string | null }> {
    return this.authService.obtenerTema(request.usuario.sub);
  }

  @Patch('tema')
  @UseGuards(JwtAuthGuard)
  @ApiActualizarTema()
  actualizarTema(@Req() request: Request & { usuario: JwtPayload }, @Body() dto: TemaDto): Promise<{ tema_dx: string }> {
    return this.authService.actualizarTema(request.usuario.sub, dto.tema_dx);
  }

  @Patch('clave')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiCambiarClave()
  cambiarClave(@Req() request: Request & { usuario: JwtPayload }, @Body() dto: CambiarClaveDto): Promise<void> {
    return this.authService.cambiarClave(request.usuario.sub, dto.clave_actual, dto.clave_nueva);
  }
}
