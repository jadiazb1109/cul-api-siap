import { Body, Controller, Get, HttpCode, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificacionesUseCase } from '../application/notificaciones.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { AsignarCorreosNotificacionDto, ModificarNotificacionDto, NotificacionIdDto } from './dto/notificaciones.dto';

@ApiTags('Notificaciones')
@ApiBearerAuth('bearer')
@Controller('admin/notificaciones')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class NotificacionesController {
  constructor(private readonly notificaciones: NotificacionesUseCase) {}

  @Get()
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar notificaciones' })
  listar() {
    return this.notificaciones.listar();
  }

  @Get(':id')
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar una notificación y sus destinatarios' })
  consultar(@Param() params: NotificacionIdDto) {
    return this.notificaciones.consultar(params.id);
  }

  @Get(':id/configuracion')
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:modificar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar configuración para modificar la notificación' })
  configuracion(@Param() params: NotificacionIdDto) {
    return this.notificaciones.configuracion(params.id);
  }

  @Put(':id')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:modificar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Modificar la plantilla y el estado de una notificación' })
  modificar(@Param() params: NotificacionIdDto, @Body() datos: ModificarNotificacionDto) {
    return this.notificaciones.modificar(params.id, datos.plantilla, datos.activo);
  }

  @Get(':id/correos')
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:asignar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar destinatarios para asignación' })
  async correos(@Param() params: NotificacionIdDto) {
    const { correos } = await this.notificaciones.consultar(params.id);
    return { correos };
  }

  @Put(':id/correos')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 27, codigo: 'notificaciones:asignar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Reemplazar los destinatarios de una notificación' })
  asignar(@Param() params: NotificacionIdDto, @Body() datos: AsignarCorreosNotificacionDto) {
    return this.notificaciones.asignar(params.id, datos.correos);
  }
}
