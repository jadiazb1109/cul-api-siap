import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { SolicitudesAsesoriaUseCase } from '../application/solicitudes-asesoria.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { ActualizarSolicitudAsesoriaDto, SolicitudAsesoriaIdDto } from './dto/solicitud-asesoria.dto';
import {
  ApiActualizarSolicitudAsesoria, ApiBuscarSolicitudAsesoria, ApiListarSolicitudesAsesoria,
  ApiOpcionesSolicitudesAsesoria, ApiSolicitudesAsesoria,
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

  @Put('solicitudes-asesoria/:id')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_asesoria:modificar' })
  @ApiActualizarSolicitudAsesoria()
  actualizar(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: ActualizarSolicitudAsesoriaDto) {
    return this.useCase.actualizar(params.id, datos);
  }
}
