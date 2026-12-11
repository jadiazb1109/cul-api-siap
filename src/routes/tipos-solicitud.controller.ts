import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { TiposSolicitudUseCase } from '../application/tipos-solicitud.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { TipoSolicitudDto, TipoSolicitudIdDto, TipoSolicitudRespuestaDto } from './dto/tipo-solicitud.dto';
import {
  ApiActualizarTipoSolicitud,
  ApiBuscarTipoSolicitud,
  ApiCrearTipoSolicitud,
  ApiListarTiposSolicitud,
  ApiListarTiposSolicitudActivos,
  ApiTiposSolicitud,
} from '../swagger/tipos-solicitud.swagger';

@Controller('admin')
@ApiTiposSolicitud()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TiposSolicitudController {
  constructor(private readonly useCase: TiposSolicitudUseCase) {}

  @Get('tipos-solicitud')
  @RequierePermiso({ pagina_id: 6, codigo: 'tipos_solicitud:ver' })
  @ApiListarTiposSolicitud()
  async listar(): Promise<TipoSolicitudRespuestaDto[]> {
    const tipos = await this.useCase.listar();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-solicitud-activos')
  @RequierePermiso({ pagina_id: 6, codigo: 'tipos_solicitud:ver' })
  @ApiListarTiposSolicitudActivos()
  async listarActivos(): Promise<TipoSolicitudRespuestaDto[]> {
    const tipos = await this.useCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-solicitud/:id')
  @RequierePermiso({ pagina_id: 6, codigo: 'tipos_solicitud:consultar' })
  @ApiBuscarTipoSolicitud()
  async buscar(@Param() params: TipoSolicitudIdDto): Promise<TipoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('tipos-solicitud')
  @RequierePermiso({ pagina_id: 6, codigo: 'tipos_solicitud:adicionar' })
  @ApiCrearTipoSolicitud()
  async crear(@Body() dto: TipoSolicitudDto): Promise<TipoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('tipos-solicitud/:id')
  @RequierePermiso({ pagina_id: 6, codigo: 'tipos_solicitud:modificar' })
  @ApiActualizarTipoSolicitud()
  async actualizar(
    @Param() params: TipoSolicitudIdDto,
    @Body() dto: TipoSolicitudDto,
  ): Promise<TipoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

}
