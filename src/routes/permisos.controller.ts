import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { RolesPermisosUseCase } from '../application/roles-permisos.use-case';
import { ApiListarPermisosActivos, ApiPermisos } from '../swagger/permisos.swagger';

@Controller('admin')
@ApiPermisos()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class PermisosController {
  constructor(private readonly useCase: RolesPermisosUseCase) {}

  @Get('permisos-activos')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:asignar_permiso' })
  @ApiListarPermisosActivos()
  listarActivos() {
    return this.useCase.listarPermisosActivos();
  }
}
