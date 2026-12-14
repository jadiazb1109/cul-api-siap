import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { EstadosSolicitudUseCase } from '../application/estados-solicitud.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { EstadoSolicitudDto, EstadoSolicitudIdDto, EstadoSolicitudRespuestaDto } from './dto/estado-solicitud.dto';
import { ApiActualizarEstadoSolicitud, ApiBuscarEstadoSolicitud, ApiCrearEstadoSolicitud, ApiEstadosSolicitud, ApiListarEstadosSolicitud } from '../swagger/estados-solicitud.swagger';

@Controller('admin')
@ApiEstadosSolicitud()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadosSolicitudController {
  constructor(private readonly useCase: EstadosSolicitudUseCase) {}

  @Get('estados-solicitud')
  @RequierePermiso({ pagina_id: 18, codigo: 'estados_solicitud:ver', requiere_configuracion: true })
  @ApiListarEstadosSolicitud()
  async listar(): Promise<EstadoSolicitudRespuestaDto[]> {
    return (await this.useCase.listar()).map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('estados-solicitud-activos')
  @RequierePermiso({ pagina_id: 18, codigo: 'estados_solicitud:ver', requiere_configuracion: true })
  @ApiListarEstadosSolicitud(true)
  async listarActivos(): Promise<EstadoSolicitudRespuestaDto[]> {
    return (await this.useCase.listarActivos()).map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('estados-solicitud/:id')
  @RequierePermiso({ pagina_id: 18, codigo: 'estados_solicitud:consultar', requiere_configuracion: true })
  @ApiBuscarEstadoSolicitud()
  async buscar(@Param() params: EstadoSolicitudIdDto): Promise<EstadoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('estados-solicitud')
  @RequierePermiso({ pagina_id: 18, codigo: 'estados_solicitud:adicionar', requiere_configuracion: true })
  @ApiCrearEstadoSolicitud()
  async crear(@Body() dto: EstadoSolicitudDto): Promise<EstadoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('estados-solicitud/:id')
  @RequierePermiso({ pagina_id: 18, codigo: 'estados_solicitud:modificar', requiere_configuracion: true })
  @ApiActualizarEstadoSolicitud()
  async actualizar(@Param() params: EstadoSolicitudIdDto, @Body() dto: EstadoSolicitudDto): Promise<EstadoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
