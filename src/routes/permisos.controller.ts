import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesPermisosUseCase } from '../application/roles-permisos.use-case';
import { ApiListarPermisosActivos, ApiPermisos } from '../swagger/permisos.swagger';

@Controller('admin')
@ApiPermisos()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard)
export class PermisosController {
  constructor(private readonly useCase: RolesPermisosUseCase) {}

  @Get('permisos-activos')
  @ApiListarPermisosActivos()
  listarActivos() {
    return this.useCase.listarPermisosActivos();
  }
}
