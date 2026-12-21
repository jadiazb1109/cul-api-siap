import { Body, Controller, Delete, Get, Header, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { ProfesionalActualUseCase } from '../application/profesional-actual.use-case';
import { SolicitudesCitasUseCase } from '../application/solicitudes-citas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CitaIdDto, GestionarCitaDto } from './dto/solicitud-cita.dto';
import { ExpedientesCitasUseCase } from '../application/expedientes-citas.use-case';
import { EnviarTestSolicitudDto, GuardarTestSolicitudDto, OpcionTestSolicitudDto, ResultadoPruebaSolicitudDto, SolicitudAsesoriaIdDto } from './dto/solicitud-asesoria.dto';
import { ApiDesactivarPruebaSolicitud, ApiDetalleTestSolicitud, ApiEnviarTestSolicitud, ApiGuardarTestSolicitud, ApiOpcionesTestSolicitud, ApiPruebasRealizadas, ApiRespuestasPruebaSolicitud, ApiResultadoPruebaSolicitud } from '../swagger/solicitudes-asesoria.swagger';

@Controller('admin/profesional')
@ApiTags('Profesional autenticado')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Sesión inválida o expirada' })
@UseGuards(JwtAuthGuard)
export class ProfesionalActualController {
  constructor(private readonly profesional: ProfesionalActualUseCase, private readonly citasUseCase: SolicitudesCitasUseCase,
    private readonly expedientesCitas: ExpedientesCitasUseCase) {}

  @Get('solicitudes')
  @ApiOperation({ summary: 'Listar solicitudes activas asignadas al profesional autenticado' })
  solicitudes(@Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.listarSolicitudes(request.usuario.sub);
  }

  @Get('expedientes')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar expedientes asignados al profesional autenticado' })
  expedientes(@Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.listarExpedientes(request.usuario.sub);
  }

  @Get('solicitudes/:id/test')
  @Header('Cache-Control', 'no-store')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:ver', requiere_configuracion: true })
  @ApiPruebasRealizadas()
  pruebasSolicitud(@Param() params: SolicitudAsesoriaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.pruebasSolicitud(request.usuario.sub, params.id);
  }

  @Get('solicitudes/:id/test/opciones')
  @Header('Cache-Control', 'no-store')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:adicionar', requiere_configuracion: true })
  @ApiOpcionesTestSolicitud()
  opcionesTestSolicitud(@Param() params: SolicitudAsesoriaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.opcionesTestSolicitud(request.usuario.sub, params.id);
  }

  @Get('solicitudes/:id/test/opciones/:pruebaId')
  @Header('Cache-Control', 'no-store')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:adicionar', requiere_configuracion: true })
  @ApiDetalleTestSolicitud()
  pruebaParaSolicitud(@Param() params: OpcionTestSolicitudDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.pruebaParaSolicitud(request.usuario.sub, params.id, params.pruebaId);
  }

  @Post('solicitudes/:id/test')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:adicionar', requiere_configuracion: true })
  @ApiGuardarTestSolicitud()
  guardarTestSolicitud(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: GuardarTestSolicitudDto,
    @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.guardarTestSolicitud(request.usuario.sub, params.id, datos.prueba_id, datos.respuestas);
  }

  @Post('solicitudes/:id/test/enviar-correo')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:adicionar', requiere_configuracion: true })
  @ApiEnviarTestSolicitud()
  enviarTestSolicitud(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: EnviarTestSolicitudDto,
    @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.enviarTestSolicitud(request.usuario.sub, params.id, datos.prueba_id, datos.correo, request.headers.origin);
  }

  @Get('solicitudes/:id/test/:respuestaId')
  @Header('Cache-Control', 'no-store')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:consultar_resultados', requiere_configuracion: true })
  @ApiResultadoPruebaSolicitud()
  resultadoSolicitud(@Param() params: ResultadoPruebaSolicitudDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.resultadoSolicitud(request.usuario.sub, params.id, params.respuestaId);
  }

  @Get('solicitudes/:id/test/:respuestaId/respuestas')
  @Header('Cache-Control', 'no-store')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:consultar', requiere_configuracion: true })
  @ApiRespuestasPruebaSolicitud()
  respuestasSolicitud(@Param() params: ResultadoPruebaSolicitudDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.respuestasSolicitud(request.usuario.sub, params.id, params.respuestaId);
  }

  @Delete('solicitudes/:id/test/:respuestaId')
  @HttpCode(204)
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_test:eliminar', requiere_configuracion: true })
  @ApiDesactivarPruebaSolicitud()
  eliminarTestSolicitud(@Param() params: ResultadoPruebaSolicitudDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.eliminarTestSolicitud(request.usuario.sub, params.id, params.respuestaId);
  }

  @Get('citas')
  @ApiOperation({ summary: 'Listar citas activas del profesional autenticado' })
  citas(@Req() request: Request & { usuario: JwtPayload }) {
    return this.profesional.listarCitas(request.usuario.sub);
  }

  @Get('citas/expedientes/:id/estados')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:consultar', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Consultar historial de una cita propia de expediente' })
  historialCitaExpediente(@Param() params: CitaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientesCitas.historial(params.id, request.usuario.sub);
  }

  @Get('citas/expedientes/:id/gestion')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Consultar gestión de una cita propia de expediente' })
  detalleGestionExpediente(@Param() params: CitaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientesCitas.detalleGestion(params.id, request.usuario.sub);
  }

  @Post('citas/expedientes/:id/gestion')
  @HttpCode(204)
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_citas:gestion', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Gestionar una cita propia de expediente' })
  gestionarExpediente(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientesCitas.gestionar(params.id, datos, request.usuario.sub, true);
  }

  @Get('citas/:id/estados')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:consultar', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Consultar historial de estado y horario de una cita propia' })
  historialCita(@Param() params: CitaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citasUseCase.historial(params.id, request.usuario.sub);
  }

  @Get('citas/:id/gestion')
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Consultar datos y seguimientos de una cita propia' })
  detalleGestion(@Param() params: CitaIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citasUseCase.detalleGestion(params.id, request.usuario.sub);
  }

  @Post('citas/:id/gestion')
  @HttpCode(204)
  @UseGuards(PermisosGuard)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_citas:gestion', requiere_configuracion: true, solo_codigo: true })
  @ApiOperation({ summary: 'Actualizar una cita propia y adicionar su seguimiento' })
  gestionar(@Param() params: CitaIdDto, @Body() datos: GestionarCitaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.citasUseCase.gestionar(params.id, datos, request.usuario.sub, true);
  }
}
