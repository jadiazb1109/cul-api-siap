import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsuariosRolesUseCase } from '../application/usuarios-roles.use-case';
import { UsuariosUseCase } from '../application/usuarios.use-case';
import {
  AsignarRolesDto,
  UsuarioActualizarDto,
  UsuarioDto,
  UsuarioIdDto,
  UsuarioRespuestaDto,
} from './dto/usuario-rol.dto';
import {
  ApiAsignarRolesUsuario,
  ApiListarRolesUsuario,
  ApiUsuarios,
} from '../swagger/usuarios-roles.swagger';
import {
  ApiActualizarUsuario,
  ApiBuscarUsuario,
  ApiCrearUsuario,
  ApiListarUsuarios,
  ApiListarUsuariosActivos,
} from '../swagger/usuarios.swagger';

@Controller('admin')
@ApiUsuarios()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard)
export class UsuariosController {
  constructor(
    private readonly useCase: UsuariosRolesUseCase,
    private readonly usuariosUseCase: UsuariosUseCase,
  ) {}

  @Get('usuarios')
  @ApiListarUsuarios()
  async listar(): Promise<UsuarioRespuestaDto[]> {
    const usuarios = await this.usuariosUseCase.listar();
    return usuarios.map((usuario) => this.respuesta(usuario));
  }

  @Get('usuarios-activos')
  @ApiListarUsuariosActivos()
  async listarActivos(): Promise<UsuarioRespuestaDto[]> {
    const usuarios = await this.usuariosUseCase.listarActivos();
    return usuarios.map((usuario) => this.respuesta(usuario));
  }

  @Get('usuarios/:id')
  @ApiBuscarUsuario()
  async buscar(@Param() params: UsuarioIdDto): Promise<UsuarioRespuestaDto> {
    return this.respuesta(await this.usuariosUseCase.buscar(params.id));
  }

  @Post('usuarios')
  @ApiCrearUsuario()
  async crear(@Body() dto: UsuarioDto): Promise<UsuarioRespuestaDto> {
    return this.respuesta(await this.usuariosUseCase.crear(dto));
  }

  @Put('usuarios/:id')
  @ApiActualizarUsuario()
  async actualizar(
    @Param() params: UsuarioIdDto,
    @Body() dto: UsuarioActualizarDto,
  ): Promise<UsuarioRespuestaDto> {
    return this.respuesta(await this.usuariosUseCase.actualizar(params.id, dto));
  }

  @Get('usuarios/:id/roles')
  @ApiListarRolesUsuario()
  listarRoles(@Param() params: UsuarioIdDto) {
    return this.useCase.listarRolesPorUsuario(params.id);
  }

  @Post('usuarios/:id/roles/asignar')
  @ApiAsignarRolesUsuario()
  asignarRoles(@Param() params: UsuarioIdDto, @Body() dto: AsignarRolesDto) {
    return this.useCase.asignarRoles(params.id, dto.rol_ids);
  }

  private respuesta(usuario: {
    id: number;
    usuario: string;
    nombre: string;
    correo: string;
    tema_dx: string | null;
    activo: boolean;
  }): UsuarioRespuestaDto {
    const { id, usuario: username, nombre, correo, tema_dx, activo } = usuario;
    return { id, usuario: username, nombre, correo, tema_dx, activo };
  }
}
