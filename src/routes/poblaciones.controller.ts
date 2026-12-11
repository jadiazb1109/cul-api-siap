import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { PoblacionesUseCase } from '../application/poblaciones.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { PoblacionDto, PoblacionIdDto, PoblacionRespuestaDto } from './dto/poblacion.dto';
import {
  ApiActualizarPoblacion,
  ApiBuscarPoblacion,
  ApiCrearPoblacion,
  ApiListarPoblaciones,
  ApiListarPoblacionesActivas,
  ApiPoblaciones,
} from '../swagger/poblaciones.swagger';

@Controller('admin')
@ApiPoblaciones()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class PoblacionesController {
  constructor(private readonly useCase: PoblacionesUseCase) {}

  @Get('poblaciones')
  @RequierePermiso({ pagina_id: 8, codigo: 'poblaciones:ver' })
  @ApiListarPoblaciones()
  async listar(): Promise<PoblacionRespuestaDto[]> {
    const poblaciones = await this.useCase.listar();
    return poblaciones.map((poblacion) => this.respuesta(poblacion));
  }

  @Get('poblaciones-activas')
  @RequierePermiso({ pagina_id: 8, codigo: 'poblaciones:ver' })
  @ApiListarPoblacionesActivas()
  async listarActivas(): Promise<PoblacionRespuestaDto[]> {
    const poblaciones = await this.useCase.listarActivos();
    return poblaciones.map((poblacion) => this.respuesta(poblacion));
  }

  @Get('poblaciones/:id')
  @RequierePermiso({ pagina_id: 8, codigo: 'poblaciones:consultar' })
  @ApiBuscarPoblacion()
  async buscar(@Param() params: PoblacionIdDto): Promise<PoblacionRespuestaDto> {
    return this.respuesta(await this.useCase.buscar(params.id));
  }

  @Post('poblaciones')
  @RequierePermiso({ pagina_id: 8, codigo: 'poblaciones:adicionar' })
  @ApiCrearPoblacion()
  async crear(@Body() dto: PoblacionDto): Promise<PoblacionRespuestaDto> {
    const poblacion = await this.useCase.crear({
      categoria: dto.categoria,
      descripcion: dto.descripcion,
      activo: dto.activo ?? true,
    });
    return this.respuesta(poblacion);
  }

  @Put('poblaciones/:id')
  @RequierePermiso({ pagina_id: 8, codigo: 'poblaciones:modificar' })
  @ApiActualizarPoblacion()
  async actualizar(
    @Param() params: PoblacionIdDto,
    @Body() dto: PoblacionDto,
  ): Promise<PoblacionRespuestaDto> {
    return this.respuesta(await this.useCase.actualizar(params.id, dto));
  }

  private respuesta(poblacion: {
    id: number;
    categoria: 'PROGRAMA' | 'DEPARTAMENTO';
    descripcion: string;
    activo: boolean;
  }): PoblacionRespuestaDto {
    const { id, categoria, descripcion, activo } = poblacion;
    return { id, categoria, descripcion, activo };
  }
}
