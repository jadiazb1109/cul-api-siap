import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { RemisionesExternasUseCase } from '../application/remisiones-externas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { BuscarExpedienteRemisionDto, CrearRemisionExternaDto, EpsDto, NotificarRemisionExternaDto, RemisionExternaDto, RemisionIdDto } from './dto/remisiones-externas.dto';

const permiso = (codigo: string) => ({ pagina_id: 28, codigo, requiere_configuracion: true });
const permisoEps = (codigo: string) => ({ pagina_id: 30, codigo, requiere_configuracion: true });

@Controller('admin')
@ApiTags('Remisiones externas')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class RemisionesExternasController {
  constructor(private readonly servicio: RemisionesExternasUseCase) {}

  @Get('remisiones-externas-eps')
  @RequierePermiso(permisoEps('eps:ver'))
  listarEps() { return this.servicio.listarEps(); }

  @Get('remisiones-externas-eps/:id')
  @RequierePermiso(permisoEps('eps:consultar'))
  buscarEps(@Param() params: RemisionIdDto) { return this.servicio.buscarEps(params.id); }

  @Post('remisiones-externas-eps')
  @RequierePermiso(permisoEps('eps:adicionar'))
  crearEps(@Body() dto: EpsDto) { return this.servicio.guardarEps(dto); }

  @Put('remisiones-externas-eps/:id')
  @RequierePermiso(permisoEps('eps:modificar'))
  actualizarEps(@Param() params: RemisionIdDto, @Body() dto: EpsDto) { return this.servicio.guardarEps(dto, params.id); }

  @Get('remisiones-externas/opciones')
  @RequierePermiso(permiso('remisiones_externas:ver'))
  opciones() { return this.servicio.opciones(); }

  @Get('remisiones-externas/expedientes')
  @RequierePermiso(permiso('remisiones_externas:adicionar'))
  expedientes(@Query() query: BuscarExpedienteRemisionDto) { return this.servicio.buscarExpedientes(query.q); }

  @Get('remisiones-externas')
  @RequierePermiso(permiso('remisiones_externas:ver'))
  listar() { return this.servicio.listar(); }

  @Get('remisiones-externas/:id/notificaciones')
  @RequierePermiso(permiso('remisiones_externas:ver'))
  notificaciones(@Param() params: RemisionIdDto) { return this.servicio.notificaciones(params.id); }

  @Post('remisiones-externas/:id/notificaciones')
  @RequierePermiso(permiso('remisiones_externas:notificar'))
  notificar(@Param() params: RemisionIdDto, @Body() dto: NotificarRemisionExternaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.servicio.notificar(params.id, dto.correo, request.usuario.sub);
  }

  @Get('remisiones-externas/:id')
  @RequierePermiso(permiso('remisiones_externas:consultar'))
  buscar(@Param() params: RemisionIdDto) { return this.servicio.buscar(params.id); }

  @Post('remisiones-externas')
  @RequierePermiso(permiso('remisiones_externas:adicionar'))
  crear(@Body() dto: CrearRemisionExternaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.servicio.crear(dto, request.usuario.sub);
  }

  @Put('remisiones-externas/:id')
  @RequierePermiso(permiso('remisiones_externas:modificar'))
  actualizar(@Param() params: RemisionIdDto, @Body() dto: RemisionExternaDto) { return this.servicio.actualizar(params.id, dto); }

  @Delete('remisiones-externas/:id')
  @HttpCode(204)
  @RequierePermiso(permiso('remisiones_externas:eliminar'))
  eliminar(@Param() params: RemisionIdDto) { return this.servicio.eliminar(params.id); }
}
