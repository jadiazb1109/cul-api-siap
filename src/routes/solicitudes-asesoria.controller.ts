import { Body, Controller, Get, Param, Put, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { SolicitudesAsesoriaUseCase } from '../application/solicitudes-asesoria.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { ActualizarSolicitudAsesoriaDto, SolicitudAsesoriaIdDto } from './dto/solicitud-asesoria.dto';
import {
  ApiActualizarSolicitudAsesoria, ApiBuscarSolicitudAsesoria, ApiListarSolicitudesAsesoria,
  ApiHistorialEstadosSolicitud, ApiOpcionesSolicitudesAsesoria, ApiSolicitudesAsesoria,
} from '../swagger/solicitudes-asesoria.swagger';

@Controller('admin')
@ApiSolicitudesAsesoria()
@UseGuards(JwtAuthGuard, PermisosGuard)
export class SolicitudesAsesoriaController {
  constructor(private readonly useCase: SolicitudesAsesoriaUseCase) {}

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

  @Put('solicitudes-asesoria/:id')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:modificar' })
  @ApiActualizarSolicitudAsesoria()
  actualizar(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: ActualizarSolicitudAsesoriaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.useCase.actualizar(params.id, datos, request.usuario.sub);
  }
}
