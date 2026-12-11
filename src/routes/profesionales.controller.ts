import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProfesionalesUseCase } from '../application/profesionales.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CargoProfesional, Profesional, UsuarioProfesional } from '../domain/profesional';
import { ProfesionalDto, ProfesionalIdDto } from './dto/profesional.dto';
import {
  ApiActualizarProfesional,
  ApiBuscarProfesional,
  ApiCrearProfesional,
  ApiListarCargosProfesional,
  ApiListarProfesionales,
  ApiListarUsuariosProfesional,
  ApiProfesionales,
} from '../swagger/profesionales.swagger';

@Controller('admin')
@ApiProfesionales()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ProfesionalesController {
  constructor(private readonly useCase: ProfesionalesUseCase) {}

  @Get('profesionales')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:ver', requiere_configuracion: true })
  @ApiListarProfesionales()
  listar(): Promise<Profesional[]> {
    return this.useCase.listar();
  }

  @Get('profesionales-usuarios')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:ver', requiere_configuracion: true })
  @ApiListarUsuariosProfesional()
  listarUsuarios(): Promise<UsuarioProfesional[]> {
    return this.useCase.listarUsuarios();
  }

  @Get('profesionales-cargos')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:ver', requiere_configuracion: true })
  @ApiListarCargosProfesional()
  listarCargos(): Promise<CargoProfesional[]> {
    return this.useCase.listarCargos();
  }

  @Get('profesionales/:id')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:consultar', requiere_configuracion: true })
  @ApiBuscarProfesional()
  buscar(@Param() params: ProfesionalIdDto): Promise<Profesional> {
    return this.useCase.buscar(params.id);
  }

  @Post('profesionales')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:adicionar', requiere_configuracion: true })
  @ApiCrearProfesional()
  crear(@Body() dto: ProfesionalDto): Promise<Profesional> {
    return this.useCase.crear(dto);
  }

  @Put('profesionales/:id')
  @RequierePermiso({ pagina_id: 15, codigo: 'profesionales:modificar', requiere_configuracion: true })
  @ApiActualizarProfesional()
  actualizar(@Param() params: ProfesionalIdDto, @Body() dto: ProfesionalDto): Promise<Profesional> {
    return this.useCase.actualizar(params.id, dto);
  }
}
