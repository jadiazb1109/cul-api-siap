import { Body, Controller, ForbiddenException, Get, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { SolicitudesAsesoriaUseCase } from '../application/solicitudes-asesoria.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { ActualizarSolicitudAsesoriaDto, AsignarExpedienteSolicitudDto, BuscarExpedienteSolicitudDto, CrearExpedienteSolicitudDto, SolicitudAsesoriaIdDto } from './dto/solicitud-asesoria.dto';
import { PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';
import { cuerpoExpediente } from './expedientes.controller';
import {
  ApiActualizarSolicitudAsesoria, ApiBuscarSolicitudAsesoria, ApiListarSolicitudesAsesoria,
  ApiHistorialEstadosSolicitud, ApiOpcionesSolicitudesAsesoria, ApiSolicitudesAsesoria,
} from '../swagger/solicitudes-asesoria.swagger';

@Controller('admin')
@ApiSolicitudesAsesoria()
@UseGuards(JwtAuthGuard, PermisosGuard)
export class SolicitudesAsesoriaController {
  constructor(private readonly useCase: SolicitudesAsesoriaUseCase, private readonly permisos: PermisosUsuarioUseCase) {}

  @Get('solicitudes-asesoria')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:ver' })
  @ApiListarSolicitudesAsesoria()
  listar() {
    return this.useCase.listar();
  }

  @Get('solicitudes-asesoria-opciones')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:ver' })
  @ApiOpcionesSolicitudesAsesoria()
  opciones() {
    return this.useCase.opciones();
  }

  @Get('solicitudes-asesoria/:id')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:consultar' })
  @ApiBuscarSolicitudAsesoria()
  buscar(@Param() params: SolicitudAsesoriaIdDto) {
    return this.useCase.buscar(params.id);
  }

  @Get('solicitudes-asesoria/:id/estados')
  @RequierePermiso(
    { pagina_id: 11, codigo: 'solicitudes_asesoria:modificar' },
    { pagina_id: 11, codigo: 'solicitudes_asesoria:consultar' },
  )
  @ApiHistorialEstadosSolicitud()
  historialEstados(@Param() params: SolicitudAsesoriaIdDto) {
    return this.useCase.historialEstados(params.id);
  }

  @Get('solicitudes-asesoria/:id/expedientes')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:asignar_expediente', requiere_configuracion: true })
  @ApiOperation({ summary: 'Buscar expedientes por número de identificación para asignar' })
  buscarExpedientes(@Param() params: SolicitudAsesoriaIdDto, @Query() query: BuscarExpedienteSolicitudDto) {
    return this.useCase.buscarExpedientes(params.id, query.numero_identificacion);
  }

  @Get('solicitudes-asesoria/:id/expediente')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:asignar_expediente', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar el expediente asignado a la solicitud' })
  expedienteAsignado(@Param() params: SolicitudAsesoriaIdDto) {
    return this.useCase.expedienteAsignado(params.id);
  }

  @Put('solicitudes-asesoria/:id/expediente')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:asignar_expediente', requiere_configuracion: true })
  @ApiOperation({ summary: 'Asignar un expediente existente a la solicitud' })
  @ApiBody({ schema: { type: 'object', required: ['expediente_id', 'expediente_anterior_id'], properties: {
    expediente_id: { type: 'integer', minimum: 1 }, expediente_anterior_id: { type: 'integer', minimum: 1, nullable: true },
  } } })
  asignarExpediente(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: AsignarExpedienteSolicitudDto) {
    return this.useCase.asignarExpediente(params.id, datos.expediente_id, datos.expediente_anterior_id);
  }

  @Post('solicitudes-asesoria/:id/expediente')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:asignar_expediente', requiere_configuracion: true })
  @ApiOperation({ summary: 'Crear y asignar un expediente en una transacción' })
  @ApiBody({ schema: { type: 'object', required: ['expediente_anterior_id', 'expediente'], properties: {
    expediente_anterior_id: { type: 'integer', minimum: 1, nullable: true }, expediente: cuerpoExpediente,
  } } })
  async crearExpediente(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: CrearExpedienteSolicitudDto, @Req() request: Request & { usuario: JwtPayload }) {
    const contexto = await this.permisos.obtener(request.usuario.sub);
    if (!['expedientes:ver', 'expedientes:adicionar'].every(codigo =>
      contexto.permisos.some(permiso => permiso.pagina_id === 12 && permiso.codigo === codigo))) {
      throw new ForbiddenException('No tiene permiso para crear expedientes');
    }
    return this.useCase.crearYAsignarExpediente(params.id, datos.expediente_anterior_id, datos.expediente, request.usuario.sub);
  }

  @Put('solicitudes-asesoria/:id')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:modificar' })
  @ApiActualizarSolicitudAsesoria()
  actualizar(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: ActualizarSolicitudAsesoriaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.useCase.actualizar(params.id, datos, request.usuario.sub);
  }
}
