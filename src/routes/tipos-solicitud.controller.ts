import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put } from '@nestjs/common';
import { TiposSolicitudUseCase } from '../application/tipos-solicitud.use-case';
import { TipoSolicitudDto, TipoSolicitudIdDto } from './dto/tipo-solicitud.dto';
import {
  ApiActualizarTipoSolicitud,
  ApiBuscarTipoSolicitud,
  ApiCrearTipoSolicitud,
  ApiEliminarTipoSolicitud,
  ApiListarTiposSolicitud,
  ApiListarTiposSolicitudActivos,
  ApiTiposSolicitud,
} from '../swagger/tipos-solicitud.swagger';

@Controller()
@ApiTiposSolicitud()
export class TiposSolicitudController {
  constructor(private readonly useCase: TiposSolicitudUseCase) {}

  @Get('tipos-solicitud')
  @ApiListarTiposSolicitud()
  listar() {
    return this.useCase.listar();
  }

  @Get('tipos-solicitud-activos')
  @ApiListarTiposSolicitudActivos()
  listarActivos() {
    return this.useCase.listarActivos();
  }

  @Get('tipos-solicitud/:id')
  @ApiBuscarTipoSolicitud()
  buscar(@Param() params: TipoSolicitudIdDto) {
    return this.useCase.buscar(params.id);
  }

  @Post('tipos-solicitud')
  @ApiCrearTipoSolicitud()
  crear(@Body() dto: TipoSolicitudDto) {
    return this.useCase.crear(dto.descripcion, dto.activo);
  }

  @Put('tipos-solicitud/:id')
  @ApiActualizarTipoSolicitud()
  actualizar(@Param() params: TipoSolicitudIdDto, @Body() dto: TipoSolicitudDto) {
    return this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
  }

  @Delete('tipos-solicitud/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiEliminarTipoSolicitud()
  eliminar(@Param() params: TipoSolicitudIdDto) {
    return this.useCase.eliminar(params.id);
  }
}
