import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PeriodosUseCase } from '../application/periodos.use-case';
import { PeriodoDto, PeriodoIdDto, PeriodoRespuestaDto } from './dto/periodo.dto';
import { ApiActualizarPeriodo, ApiBuscarPeriodo, ApiBuscarPeriodoActual, ApiCrearPeriodo, ApiListarPeriodos, ApiListarPeriodosActivos, ApiPeriodos } from '../swagger/periodos.swagger';

@Controller('admin')
@ApiPeriodos()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard)
export class PeriodosController {
  constructor(private readonly useCase: PeriodosUseCase) {}

  @Get('periodos')
  @ApiListarPeriodos()
  async listar(): Promise<PeriodoRespuestaDto[]> {
    const periodos = await this.useCase.listar();
    return periodos.map((periodo) => this.respuesta(periodo));
  }

  @Get('periodos-activos')
  @ApiListarPeriodosActivos()
  async listarActivos(): Promise<PeriodoRespuestaDto[]> {
    const periodos = await this.useCase.listarActivos();
    return periodos.map((periodo) => this.respuesta(periodo));
  }

  @Get('periodos-actual')
  @ApiBuscarPeriodoActual()
  async buscarActual(): Promise<PeriodoRespuestaDto> {
    return this.respuesta(await this.useCase.buscarActual());
  }

  @Get('periodos/:id')
  @ApiBuscarPeriodo()
  async buscar(@Param() params: PeriodoIdDto): Promise<PeriodoRespuestaDto> {
    return this.respuesta(await this.useCase.buscar(params.id));
  }

  @Post('periodos')
  @ApiCrearPeriodo()
  async crear(@Body() dto: PeriodoDto): Promise<PeriodoRespuestaDto> {
    const periodo = await this.useCase.crear({
      descripcion: dto.descripcion,
      fecha_inicio: dto.fecha_inicio,
      fecha_fin: dto.fecha_fin,
      is_actual: dto.is_actual ?? false,
      activo: dto.activo ?? true,
    });
    return this.respuesta(periodo);
  }

  @Put('periodos/:id')
  @ApiActualizarPeriodo()
  async actualizar(@Param() params: PeriodoIdDto, @Body() dto: PeriodoDto): Promise<PeriodoRespuestaDto> {
    const periodo = await this.useCase.actualizar(params.id, dto);
    return this.respuesta(periodo);
  }

  private respuesta(periodo: {
    id: number;
    descripcion: string;
    fecha_inicio: string;
    fecha_fin: string;
    is_actual: boolean;
    activo: boolean;
  }): PeriodoRespuestaDto {
    const { id, descripcion, fecha_inicio, fecha_fin, is_actual, activo } = periodo;
    return { id, descripcion, fecha_inicio, fecha_fin, is_actual, activo };
  }
}
