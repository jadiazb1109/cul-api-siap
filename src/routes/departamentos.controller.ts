import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { DepartamentosUseCase } from '../application/departamentos.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { DepartamentoDto, DepartamentoIdDto, DepartamentoRespuestaDto } from './dto/departamento.dto';
import {
  ApiActualizarDepartamento,
  ApiBuscarDepartamento,
  ApiCrearDepartamento,
  ApiDepartamentos,
  ApiListarDepartamentos,
  ApiListarDepartamentosActivos,
} from '../swagger/departamentos.swagger';

@Controller('admin')
@ApiDepartamentos()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class DepartamentosController {
  constructor(private readonly useCase: DepartamentosUseCase) {}

  @Get('departamentos')
  @RequierePermiso({ pagina_id: 10, codigo: 'departamentos:ver' })
  @ApiListarDepartamentos()
  async listar(): Promise<DepartamentoRespuestaDto[]> {
    const departamentos = await this.useCase.listar();
    return departamentos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('departamentos-activos')
  @RequierePermiso({ pagina_id: 10, codigo: 'departamentos:ver' })
  @ApiListarDepartamentosActivos()
  async listarActivos(): Promise<DepartamentoRespuestaDto[]> {
    const departamentos = await this.useCase.listarActivos();
    return departamentos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('departamentos/:id')
  @RequierePermiso({ pagina_id: 10, codigo: 'departamentos:consultar' })
  @ApiBuscarDepartamento()
  async buscar(@Param() params: DepartamentoIdDto): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('departamentos')
  @RequierePermiso({ pagina_id: 10, codigo: 'departamentos:adicionar' })
  @ApiCrearDepartamento()
  async crear(@Body() dto: DepartamentoDto): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('departamentos/:id')
  @RequierePermiso({ pagina_id: 10, codigo: 'departamentos:modificar' })
  @ApiActualizarDepartamento()
  async actualizar(
    @Param() params: DepartamentoIdDto,
    @Body() dto: DepartamentoDto,
  ): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
