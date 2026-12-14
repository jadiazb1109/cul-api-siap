import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { SolicitudesCitasUseCase } from '../application/solicitudes-citas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CitaIdDto, FiltrosAgendaDto, GestionarCitaDto } from './dto/solicitud-cita.dto';

@Controller('admin/agenda')
@ApiTags('Agenda')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class AgendaController {
  constructor(private readonly citas: SolicitudesCitasUseCase) {}

  @Get('opciones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar períodos y profesionales para filtrar la agenda' })
  opciones() { return this.citas.opcionesAgenda(); }

  @Get('citas')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar citas activas por período y profesional' })
  listar(@Query() filtros: FiltrosAgendaDto) {
    return this.citas.listarAgenda(filtros.periodo_id, filtros.profesional_id);
  }

  @Get('citas/:id/estados')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar historial de estado y horario de una cita' })
  historial(@Param() params: CitaIdDto) { return this.citas.historial(params.id, undefined, true); }

  @Get('citas/:id/gestion')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar los datos de gestión de una cita' })
  detalleGestion(@Param() params: CitaIdDto) { return this.citas.detalleGestion(params.id, null); }

  @Post('citas/:id/gestion')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Actualizar una cita y adicionar su gestión' })
  gestionar(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citas.gestionar(params.id, datos, request.usuario.sub, false);
  }
}
