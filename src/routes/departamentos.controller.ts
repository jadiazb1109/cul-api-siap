import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { DepartamentosUseCase } from '../application/departamentos.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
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
@UseGuards(JwtAuthGuard)
export class DepartamentosController {
  constructor(private readonly useCase: DepartamentosUseCase) {}

  @Get('departamentos')
  @ApiListarDepartamentos()
  async listar(): Promise<DepartamentoRespuestaDto[]> {
    const departamentos = await this.useCase.listar();
    return departamentos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('departamentos-activos')
  @ApiListarDepartamentosActivos()
  async listarActivos(): Promise<DepartamentoRespuestaDto[]> {
    const departamentos = await this.useCase.listarActivos();
    return departamentos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('departamentos/:id')
  @ApiBuscarDepartamento()
  async buscar(@Param() params: DepartamentoIdDto): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('departamentos')
  @ApiCrearDepartamento()
  async crear(@Body() dto: DepartamentoDto): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('departamentos/:id')
  @ApiActualizarDepartamento()
  async actualizar(
    @Param() params: DepartamentoIdDto,
    @Body() dto: DepartamentoDto,
  ): Promise<DepartamentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
