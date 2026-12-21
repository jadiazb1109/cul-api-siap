import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { UsuariosRolesUseCase } from '../application/usuarios-roles.use-case';
import { UsuariosUseCase } from '../application/usuarios.use-case';
import {
  AsignarRolesDto,
  UsuarioActualizarDto,
  UsuarioCreadoDto,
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
  ApiListarCargosUsuario,
  ApiListarUsuarios,
  ApiListarUsuariosActivos,
  ApiRestablecerClave,
} from '../swagger/usuarios.swagger';

@Controller('admin')
@ApiUsuarios()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class UsuariosController {
  constructor(
    private readonly useCase: UsuariosRolesUseCase,
    private readonly usuariosUseCase: UsuariosUseCase,
  ) {}

  @Get('usuarios')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:ver' })
  @ApiListarUsuarios()
  async listar(): Promise<UsuarioRespuestaDto[]> {
    const usuarios = await this.usuariosUseCase.listar();
    return usuarios.map((usuario) => this.respuesta(usuario));
  }

  @Get('usuarios-activos')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:ver' })
  @ApiListarUsuariosActivos()
  async listarActivos(): Promise<UsuarioRespuestaDto[]> {
    const usuarios = await this.usuariosUseCase.listarActivos();
    return usuarios.map((usuario) => this.respuesta(usuario));
  }

  @Get('usuarios-cargos')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:ver' })
  @ApiListarCargosUsuario()
  async listarCargos() {
    const cargos = await this.usuariosUseCase.listarCargosActivos();
    return cargos.map(({ id, descripcion }) => ({ id, descripcion }));
  }

  @Get('usuarios/:id')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:consultar' })
  @ApiBuscarUsuario()
  async buscar(@Param() params: UsuarioIdDto): Promise<UsuarioRespuestaDto> {
    return this.respuesta(await this.usuariosUseCase.buscar(params.id));
  }

  @Post('usuarios')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:adicionar' })
  @ApiCrearUsuario()
  async crear(@Body() dto: UsuarioDto): Promise<UsuarioCreadoDto> {
    const resultado = await this.usuariosUseCase.crear(dto);
    return { ...this.respuesta(resultado.usuario), correo_enviado: resultado.correo_enviado };
  }

  @Put('usuarios/:id')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:modificar' })
  @ApiActualizarUsuario()
  async actualizar(
    @Param() params: UsuarioIdDto,
    @Body() dto: UsuarioActualizarDto,
  ): Promise<UsuarioRespuestaDto> {
    if (Object.values(dto).every((value) => value === undefined)) {
      throw new BadRequestException('Debe proporcionar datos para actualizar');
    }
    return this.respuesta(await this.usuariosUseCase.actualizar(params.id, dto));
  }

  @Post('usuarios/:id/restablecer-clave')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:restablecer_clave' })
  @HttpCode(HttpStatus.OK)
  @ApiRestablecerClave()
  async restablecerClave(
    @Param() params: UsuarioIdDto,
    @Req() request: Request & { usuario: JwtPayload },
  ): Promise<{ mensaje: string }> {
    await this.usuariosUseCase.restablecerClave(params.id, request.usuario.sub);
    return { mensaje: 'Contraseña restablecida y correo enviado.' };
  }

  @Get('usuarios/:id/roles')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:ver' }, { pagina_id: 1, codigo: 'usuarios:asignar_rol' })
  @ApiListarRolesUsuario()
  listarRoles(@Param() params: UsuarioIdDto) {
    return this.useCase.listarRolesPorUsuario(params.id);
  }

  @Post('usuarios/:id/roles/asignar')
  @RequierePermiso({ pagina_id: 1, codigo: 'usuarios:asignar_rol' })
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
    cargo_id: number | null;
    cargo: string | null;
    cargo_activo: boolean | null;
  }): UsuarioRespuestaDto {
    const { id, usuario: username, nombre, correo, tema_dx, activo, cargo_id, cargo, cargo_activo } = usuario;
    return { id, usuario: username, nombre, correo, tema_dx, activo, cargo_id, cargo, cargo_activo };
  }
}
