import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { RolesUseCase } from '../application/roles.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { RolDto, RolIdDto, RolRespuestaDto } from './dto/rol.dto';
import {
  ApiActualizarRol,
  ApiBuscarRol,
  ApiCrearRol,
  ApiListarRoles,
  ApiListarRolesActivos,
  ApiRoles,
  ApiListarUsuariosRol,
} from '../swagger/roles.swagger';
import { UsuariosRolesUseCase } from '../application/usuarios-roles.use-case';
import { RolIdDto as RolIdParamDto } from './dto/rol.dto';
import { RolesPermisosUseCase } from '../application/roles-permisos.use-case';
import { AsignarPermisosDto } from './dto/rol-permiso.dto';
import { ApiAsignarPermisosRol, ApiListarPermisosRol } from '../swagger/roles-permisos.swagger';

@Controller('admin')
@ApiRoles()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class RolesController {
  constructor(
    private readonly useCase: RolesUseCase,
    private readonly usuariosRolesUseCase: UsuariosRolesUseCase,
    private readonly rolesPermisosUseCase: RolesPermisosUseCase,
  ) {}

  @Get('roles')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:ver' })
  @ApiListarRoles()
  async listar(): Promise<RolRespuestaDto[]> {
    const roles = await this.useCase.listar();
    return roles.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('roles-activos')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:ver' }, { pagina_id: 1, codigo: 'usuarios:asignar_rol' })
  @ApiListarRolesActivos()
  async listarActivos(): Promise<RolRespuestaDto[]> {
    const roles = await this.useCase.listarActivos();
    return roles.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('roles/:id')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:consultar' })
  @ApiBuscarRol()
  async buscar(@Param() params: RolIdDto): Promise<RolRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('roles')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:adicionar' })
  @ApiCrearRol()
  async crear(@Body() dto: RolDto): Promise<RolRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('roles/:id')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:modificar' })
  @ApiActualizarRol()
  async actualizar(
    @Param() params: RolIdDto,
    @Body() dto: RolDto,
  ): Promise<RolRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Get('roles/:id/usuarios')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:ver' })
  @ApiListarUsuariosRol()
  async listarUsuarios(@Param() params: RolIdParamDto) {
    return this.usuariosRolesUseCase.listarUsuariosPorRol(params.id);
  }

  @Get('roles/:id/permisos')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:ver' }, { pagina_id: 2, codigo: 'roles:asignar_permiso' })
  @ApiListarPermisosRol()
  listarPermisos(@Param() params: RolIdParamDto) {
    return this.rolesPermisosUseCase.listarPermisosPorRol(params.id);
  }

  @Post('roles/:id/permisos/asignar')
  @RequierePermiso({ pagina_id: 2, codigo: 'roles:asignar_permiso' })
  @ApiAsignarPermisosRol()
  asignarPermisos(@Param() params: RolIdParamDto, @Body() dto: AsignarPermisosDto) {
    return this.rolesPermisosUseCase.asignarPermisos(params.id, dto.permiso_ids);
  }
}
