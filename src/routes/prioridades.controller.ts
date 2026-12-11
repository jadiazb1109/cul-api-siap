import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { PrioridadesUseCase } from '../application/prioridades.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { PrioridadDto, PrioridadIdDto, PrioridadRespuestaDto } from './dto/prioridad.dto';
import {
  ApiActualizarPrioridad,
  ApiBuscarPrioridad,
  ApiCrearPrioridad,
  ApiListarPrioridades,
  ApiListarPrioridadesActivas,
  ApiPrioridades,
} from '../swagger/prioridades.swagger';

@Controller('admin')
@ApiPrioridades()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class PrioridadesController {
  constructor(private readonly useCase: PrioridadesUseCase) {}

  @Get('prioridades')
  @RequierePermiso({ pagina_id: 13, codigo: 'prioridades:ver' })
  @ApiListarPrioridades()
  async listar(): Promise<PrioridadRespuestaDto[]> {
    const prioridades = await this.useCase.listar();
    return prioridades.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('prioridades-activas')
  @RequierePermiso({ pagina_id: 13, codigo: 'prioridades:ver' })
  @ApiListarPrioridadesActivas()
  async listarActivas(): Promise<PrioridadRespuestaDto[]> {
    const prioridades = await this.useCase.listarActivas();
    return prioridades.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('prioridades/:id')
  @RequierePermiso({ pagina_id: 13, codigo: 'prioridades:consultar' })
  @ApiBuscarPrioridad()
  async buscar(@Param() params: PrioridadIdDto): Promise<PrioridadRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('prioridades')
  @RequierePermiso({ pagina_id: 13, codigo: 'prioridades:adicionar' })
  @ApiCrearPrioridad()
  async crear(@Body() dto: PrioridadDto): Promise<PrioridadRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('prioridades/:id')
  @RequierePermiso({ pagina_id: 13, codigo: 'prioridades:modificar' })
  @ApiActualizarPrioridad()
  async actualizar(
    @Param() params: PrioridadIdDto,
    @Body() dto: PrioridadDto,
  ): Promise<PrioridadRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
