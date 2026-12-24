import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { SolicitudesCitasUseCase } from '../application/solicitudes-citas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CitaIdDto, FiltrosAgendaDto, GestionarCitaDto } from './dto/solicitud-cita.dto';
import { ExpedientesCitasUseCase } from '../application/expedientes-citas.use-case';
import { PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';

@Controller('admin/agenda')
@ApiTags('Agenda')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class AgendaController {
  constructor(private readonly citas: SolicitudesCitasUseCase, private readonly expedientes: ExpedientesCitasUseCase,
    private readonly permisos: PermisosUsuarioUseCase) {}

  @Get('opciones')
  @RequierePermiso(
    { pagina_id: 11, codigo: 'solicitudes_citas:ver', requiere_configuracion: true },
    { pagina_id: 12, codigo: 'expedientes_citas:ver', requiere_configuracion: true },
  )
  @ApiOperation({ summary: 'Consultar períodos y profesionales para filtrar la agenda' })
  opciones() { return this.citas.opcionesAgenda(); }

  @Get('citas')
  @RequierePermiso(
    { pagina_id: 11, codigo: 'solicitudes_citas:ver', requiere_configuracion: true },
    { pagina_id: 12, codigo: 'expedientes_citas:ver', requiere_configuracion: true },
  )
  @ApiOperation({ summary: 'Listar citas activas por período y profesional' })
  async listar(@Query() filtros: FiltrosAgendaDto, @Req() request: Request & { usuario: JwtPayload }) {
    const contexto = await this.permisos.obtener(request.usuario.sub);
    const tiene = (paginaId: number, codigo: string) => contexto.paginas_configuradas.includes(paginaId) &&
      contexto.permisos.some(p => p.pagina_id === paginaId && p.codigo === codigo);
    const [solicitudes, expedientes]: [{ id: number; fecha_inicio: string }[], { fecha_inicio: string }[]] = await Promise.all([
      tiene(11, 'solicitudes_citas:ver') ? this.citas.listarAgenda(filtros.periodo_id, filtros.profesional_id) : [],
      tiene(12, 'expedientes_citas:ver') ? this.expedientes.listarAgenda(filtros.periodo_id, filtros.profesional_id) : [],
    ]);
    return [
      ...solicitudes.map(cita => ({ ...cita, origen: 'solicitud', clave: `solicitud-${cita.id}` })),
      ...expedientes,
    ].sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio));
  }

  @Get('citas/expedientes/:id/estados')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar historial de una cita de expediente' })
  historialExpediente(@Param() params: CitaIdDto) { return this.expedientes.historial(params.id); }

  @Get('citas/expedientes/:id/gestion')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar datos de gestión de una cita de expediente' })
  detalleGestionExpediente(@Param() params: CitaIdDto) { return this.expedientes.detalleGestion(params.id, null); }

  @Post('citas/expedientes/:id/gestion')
  @HttpCode(200)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Gestionar una cita de expediente' })
  gestionarExpediente(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientes.gestionar(params.id, datos, request.usuario.sub, false);
  }

  @Get('citas/:id/estados')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar historial de estado y horario de una cita' })
  historial(@Param() params: CitaIdDto) { return this.citas.historial(params.id, undefined, true); }

  @Get('citas/:id/gestion')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar los datos de gestión de una cita' })
  detalleGestion(@Param() params: CitaIdDto) { return this.citas.detalleGestion(params.id, null); }

  @Post('citas/:id/gestion')
  @HttpCode(200)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true })
  @ApiOperation({ summary: 'Actualizar una cita y adicionar su gestión' })
  gestionar(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citas.gestionar(params.id, datos, request.usuario.sub, false);
  }
}
