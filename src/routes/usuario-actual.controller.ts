import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { CambiarClaveDto } from '../auth/dto/cambiar-clave.dto';
import { TemaDto } from '../auth/dto/tema.dto';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { ApiActualizarTema, ApiCambiarClave, ApiObtenerTema } from '../swagger/auth.swagger';
import { ApiUsuarios } from '../swagger/usuarios-roles.swagger';

@Controller('admin/usuarios/me')
@ApiUsuarios()
@UseGuards(JwtAuthGuard)
export class UsuarioActualController {
  constructor(private readonly authService: AuthService) {}

  @Get('cargo')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Consultar el cargo del usuario autenticado como profesional activo' })
  @ApiOkResponse({ schema: { type: 'object', required: ['cargo'], properties: { cargo: { type: 'string', nullable: true } } } })
  @ApiUnauthorizedResponse({ description: 'Token inválido, expirado o usuario inactivo' })
  obtenerCargo(@Req() request: Request & { usuario: JwtPayload }): Promise<{ cargo: string | null }> {
    return this.authService.obtenerCargo(request.usuario.sub);
  }

  @Get('tema')
  @ApiObtenerTema()
  obtenerTema(@Req() request: Request & { usuario: JwtPayload }): Promise<{ tema_dx: string | null }> {
    return this.authService.obtenerTema(request.usuario.sub);
  }

  @Patch('tema')
  @ApiActualizarTema()
  actualizarTema(@Req() request: Request & { usuario: JwtPayload }, @Body() dto: TemaDto): Promise<{ tema_dx: string }> {
    return this.authService.actualizarTema(request.usuario.sub, dto.tema_dx);
  }

  @Patch('clave')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCambiarClave()
  cambiarClave(@Req() request: Request & { usuario: JwtPayload }, @Body() dto: CambiarClaveDto): Promise<void> {
    return this.authService.cambiarClave(request.usuario.sub, dto.clave_actual, dto.clave_nueva);
  }
}
