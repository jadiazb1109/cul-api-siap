import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { PermisosUsuario, PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { ApiUsuarios } from '../swagger/usuarios-roles.swagger';

@Controller('admin/usuarios/me')
@ApiUsuarios()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard)
export class PermisosUsuarioController {
  constructor(private readonly useCase: PermisosUsuarioUseCase) {}

  @Get('permisos')
  @ApiOperation({ summary: 'Consultar permisos del usuario autenticado' })
  @ApiOkResponse({
    description: 'Permisos activos sin duplicados y páginas con permisos configurados',
    schema: {
      type: 'object',
      required: ['paginas_configuradas', 'permisos'],
      properties: {
        paginas_configuradas: { type: 'array', items: { type: 'integer' } },
        permisos: {
          type: 'array',
          items: {
            type: 'object',
            required: ['pagina_id', 'codigo'],
            properties: { pagina_id: { type: 'integer' }, codigo: { type: 'string' } },
          },
        },
      },
    },
  })
  obtener(@Req() request: Request & { usuario: JwtPayload }): Promise<PermisosUsuario> {
    return this.useCase.obtener(request.usuario.sub);
  }
}
