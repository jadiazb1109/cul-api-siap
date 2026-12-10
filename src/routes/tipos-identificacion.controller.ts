import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { TiposIdentificacionUseCase } from '../application/tipos-identificacion.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  TipoIdentificacionDto,
  TipoIdentificacionIdDto,
  TipoIdentificacionRespuestaDto,
} from './dto/tipo-identificacion.dto';
import {
  ApiActualizarTipoIdentificacion,
  ApiBuscarTipoIdentificacion,
  ApiCrearTipoIdentificacion,
  ApiListarTiposIdentificacion,
  ApiListarTiposIdentificacionActivos,
  ApiTiposIdentificacion,
} from '../swagger/tipos-identificacion.swagger';

@Controller('admin')
@ApiTiposIdentificacion()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard)
export class TiposIdentificacionController {
  constructor(private readonly useCase: TiposIdentificacionUseCase) {}

  @Get('tipos-identificacion')
  @ApiListarTiposIdentificacion()
  async listar(): Promise<TipoIdentificacionRespuestaDto[]> {
    const tipos = await this.useCase.listar();
    return tipos.map((tipo) => this.respuesta(tipo));
  }

  @Get('tipos-identificacion-activos')
  @ApiListarTiposIdentificacionActivos()
  async listarActivos(): Promise<TipoIdentificacionRespuestaDto[]> {
    const tipos = await this.useCase.listarActivos();
    return tipos.map((tipo) => this.respuesta(tipo));
  }

  @Get('tipos-identificacion/:id')
  @ApiBuscarTipoIdentificacion()
  async buscar(@Param() params: TipoIdentificacionIdDto): Promise<TipoIdentificacionRespuestaDto> {
    return this.respuesta(await this.useCase.buscar(params.id));
  }

  @Post('tipos-identificacion')
  @ApiCrearTipoIdentificacion()
  async crear(@Body() dto: TipoIdentificacionDto): Promise<TipoIdentificacionRespuestaDto> {
    const tipo = await this.useCase.crear(dto.abreviatura, dto.descripcion, dto.activo);
    return this.respuesta(tipo);
  }

  @Put('tipos-identificacion/:id')
  @ApiActualizarTipoIdentificacion()
  async actualizar(
    @Param() params: TipoIdentificacionIdDto,
    @Body() dto: TipoIdentificacionDto,
  ): Promise<TipoIdentificacionRespuestaDto> {
    const tipo = await this.useCase.actualizar(params.id, dto.abreviatura, dto.descripcion, dto.activo);
    return this.respuesta(tipo);
  }

  private respuesta(tipo: {
    id: number;
    abreviatura: string;
    descripcion: string;
    activo: boolean;
  }): TipoIdentificacionRespuestaDto {
    const { id, abreviatura, descripcion, activo } = tipo;
    return { id, abreviatura, descripcion, activo };
  }
}
