import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ExpedientesCitasUseCase } from '../application/expedientes-citas.use-case';
import { ExpedientesGestionesUseCase } from '../application/expedientes-gestiones.use-case';
import { SolicitudesCitasUseCase } from '../application/solicitudes-citas.use-case';
import { SolicitudesGestionesUseCase } from '../application/solicitudes-gestiones.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CrearSolicitudGestionDto } from './dto/solicitud-gestion.dto';
import { CitaIdDto, DisponibilidadCitaDto, GestionarCitaDto, HorarioCitaDto } from './dto/solicitud-cita.dto';

@Controller('admin/expedientes')
@ApiTags('Gestiones y citas de expedientes')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ExpedientesGestionesController {
  constructor(
    private readonly gestiones: ExpedientesGestionesUseCase,
    private readonly citas: ExpedientesCitasUseCase,
    private readonly solicitudesGestiones: SolicitudesGestionesUseCase,
    private readonly solicitudesCitas: SolicitudesCitasUseCase,
  ) {}

  @Get('gestiones/opciones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Opciones para registrar una gestión' })
  opciones() { return this.solicitudesGestiones.opciones(); }

  @Get('gestiones/periodo-actual')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar el período actual de gestión' })
  periodoActual() { return this.solicitudesGestiones.periodoActual(); }

  @Get('gestiones/citas/opciones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Opciones para registrar una cita' })
  opcionesCita() { return this.solicitudesCitas.opciones(); }

  @Get('gestiones/citas/disponibilidad')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar disponibilidad informativa de un profesional' })
  disponibilidad(@Query() datos: DisponibilidadCitaDto) { return this.solicitudesCitas.disponibilidad(datos, 'expediente'); }

  @Get('citas/:id/estados')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar historial de estado y horario de una cita de expediente' })
  historial(@Param() params: CitaIdDto) { return this.citas.historial(params.id); }

  @Get('citas/:id/gestion')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar la gestión de una cita de expediente' })
  detalleGestion(@Param() params: CitaIdDto) { return this.citas.detalleGestion(params.id, null); }

  @Post('citas/:id/gestion')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Gestionar una cita de expediente' })
  gestionar(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citas.gestionar(params.id, datos, request.usuario.sub, false);
  }

  @Get(':expedienteId/citas')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar citas de un expediente' })
  citasExpediente(@Param('expedienteId', ParseIntPipe) expedienteId: number) {
    return this.citas.listarExpediente(expedienteId);
  }

  @Get(':expedienteId/gestiones/citas/disponibilidad')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar cruces de citas del expediente' })
  disponibilidadExpediente(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Query() datos: HorarioCitaDto) {
    return this.citas.disponibilidadExpediente(expedienteId, datos);
  }

  @Get(':expedienteId/gestiones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar gestiones del expediente' })
  listar(@Param('expedienteId', ParseIntPipe) expedienteId: number) { return this.gestiones.listar(expedienteId); }

  @Post(':expedienteId/gestiones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Adicionar una gestión al expediente' })
  @ApiBody({ type: CrearSolicitudGestionDto })
  crear(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Body() datos: CrearSolicitudGestionDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.gestiones.crear(expedienteId, datos, request.usuario.sub);
  }

  @Delete(':expedienteId/gestiones/:gestionId')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_gestiones:eliminar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Desactivar una gestión del expediente' })
  eliminar(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Param('gestionId', ParseIntPipe) gestionId: number) {
    return this.gestiones.eliminar(expedienteId, gestionId);
  }
}
