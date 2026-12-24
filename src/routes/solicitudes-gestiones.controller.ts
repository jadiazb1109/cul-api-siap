import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { SolicitudesGestionesUseCase } from '../application/solicitudes-gestiones.use-case';
import { SolicitudesCitasUseCase } from '../application/solicitudes-citas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CrearSolicitudGestionDto, SolicitudGestionDetalleIdDto, SolicitudGestionIdDto } from './dto/solicitud-gestion.dto';
import { ActualizarCitaDto, CitaIdDto, DisponibilidadCitaDto, HorarioCitaDto } from './dto/solicitud-cita.dto';

@ApiTags('Gestiones de solicitudes')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@Controller('admin/solicitudes-asesoria')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class SolicitudesGestionesController {
  constructor(private readonly gestiones: SolicitudesGestionesUseCase, private readonly citas: SolicitudesCitasUseCase) {}

  @Get('gestiones/citas/opciones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Opciones activas para registrar una cita con la gestión' })
  opcionesCita() { return this.citas.opciones(); }

  @Get('gestiones/citas/disponibilidad')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar disponibilidad informativa de un profesional' })
  disponibilidad(@Query() datos: DisponibilidadCitaDto) { return this.citas.disponibilidad(datos); }

  @Get('citas/:id/estados')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar historial de estado y horario de una cita' })
  historialCita(@Param() params: CitaIdDto) { return this.citas.historial(params.id); }

  @Get('citas/:id')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar una cita' })
  buscarCita(@Param() params: CitaIdDto) { return this.citas.buscar(params.id); }

  @Put('citas/:id')
  @HttpCode(200)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:modificar' })
  @ApiOperation({ summary: 'Actualizar una cita; modificar horario requiere reprogramada' })
  @ApiBody({ schema: { type: 'object', additionalProperties: false,
    required: ['prioridad_id', 'fecha_inicio', 'fecha_fin', 'profesional_id', 'id_estado', 'observaciones', 'reprogramada'],
    properties: {
      prioridad_id: { type: 'integer', minimum: 1 }, fecha_inicio: { type: 'string', example: '2026-12-14T09:00:00' },
      fecha_fin: { type: 'string', example: '2026-12-14T10:00:00' }, profesional_id: { type: 'integer', minimum: 1 },
      id_estado: { type: 'integer', minimum: 1 }, observaciones: { type: 'string', minLength: 1, maxLength: 500 },
      reprogramada: { type: 'boolean' },
    },
  } })
  @ApiOkResponse({ description: 'Cita actualizada; correo_cita indica el resultado de la notificación, o null si no cambió el horario' })
  actualizarCita(@Param() params: CitaIdDto, @Body() datos: ActualizarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citas.actualizar(params.id, datos, request.usuario.sub);
  }

  @Get('gestiones/opciones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar tipos, contactos y resultados activos para una gestión' })
  opciones() {
    return this.gestiones.opciones();
  }

  @Get('gestiones/periodo-actual')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar el período actual activo para una gestión' })
  @ApiOkResponse({ description: 'Período actual activo, o null si no existe' })
  periodoActual() {
    return this.gestiones.periodoActual();
  }

  @Get(':solicitudId/gestiones/citas/disponibilidad')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar cruces de citas activas de una solicitud' })
  disponibilidadSolicitud(@Param() params: SolicitudGestionIdDto, @Query() datos: HorarioCitaDto) {
    return this.citas.disponibilidadSolicitud(params.solicitudId, datos);
  }

  @Get(':solicitudId/gestiones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar las gestiones de una solicitud' })
  @ApiOkResponse({ description: 'Gestiones ordenadas por fecha de gestión descendente' })
  listar(@Param() params: SolicitudGestionIdDto) {
    return this.gestiones.listar(params.solicitudId);
  }

  @Post(':solicitudId/gestiones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Adicionar una gestión a una solicitud' })
  @ApiBody({ schema: {
    type: 'object',
    required: ['tipo_id', 'tipo_contacto_id', 'resultado_id', 'gestion'],
    additionalProperties: false,
    properties: {
      tipo_id: { type: 'integer', minimum: 1 },
      tipo_contacto_id: { type: 'integer', minimum: 1 },
      resultado_id: { type: 'integer', minimum: 1 },
      medio: { type: 'string', maxLength: 100, nullable: true },
      agendo_cita: { type: 'boolean', default: false },
      cita: { type: 'object', required: ['prioridad_id', 'fecha_inicio', 'fecha_fin', 'profesional_id', 'id_estado', 'observaciones'], properties: {
        prioridad_id: { type: 'integer', minimum: 1 }, fecha_inicio: { type: 'string', example: '2026-12-14T09:00:00' },
        fecha_fin: { type: 'string', example: '2026-12-14T10:00:00' }, profesional_id: { type: 'integer', minimum: 1 },
        id_estado: { type: 'integer', minimum: 1 }, observaciones: { type: 'string', minLength: 1, maxLength: 500 },
      } },
      gestion: { type: 'string', minLength: 1 },
      activo: { type: 'boolean', default: true },
    },
  } })
  @ApiCreatedResponse({ schema: { type: 'object', required: ['id', 'periodo'], properties: {
    id: { type: 'integer' },
    periodo: { type: 'object', required: ['id', 'descripcion'], properties: {
      id: { type: 'integer' }, descripcion: { type: 'string' },
    } },
  } } })
  crear(@Param() params: SolicitudGestionIdDto, @Body() datos: CrearSolicitudGestionDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.gestiones.crear(params.solicitudId, datos, request.usuario.sub);
  }

  @Delete(':solicitudId/gestiones/:gestionId')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_gestiones:eliminar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Desactivar una gestión de una solicitud' })
  @ApiNoContentResponse({ description: 'Gestión desactivada' })
  eliminar(@Param() params: SolicitudGestionDetalleIdDto) {
    return this.gestiones.eliminar(params.solicitudId, params.gestionId);
  }
}
