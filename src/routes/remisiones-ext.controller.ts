import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { RemisionesExtUseCase } from '../application/remisiones-ext.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { BuscarExpedienteRemisionDto, CrearRemisionExternaDto, EpsDto, NotificarRemisionExternaDto, RemisionExternaDto, RemisionIdDto } from './dto/remisiones-ext.dto';

const permiso = (codigo: string) => ({ pagina_id: 28, codigo, requiere_configuracion: true });
const permisoEps = (codigo: string) => ({ pagina_id: 30, codigo, requiere_configuracion: true });

@Controller('admin')
@ApiTags('Remisiones externas')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class RemisionesExtController {
  constructor(private readonly servicio: RemisionesExtUseCase) {}

  @Get('remisiones-ext-eps')
  @RequierePermiso(permisoEps('eps:ver'))
  listarEps() { return this.servicio.listarEps(); }

  @Get('remisiones-ext-eps/:id')
  @RequierePermiso(permisoEps('eps:consultar'))
  buscarEps(@Param() params: RemisionIdDto) { return this.servicio.buscarEps(params.id); }

  @Post('remisiones-ext-eps')
  @RequierePermiso(permisoEps('eps:adicionar'))
  crearEps(@Body() dto: EpsDto) { return this.servicio.guardarEps(dto); }

  @Put('remisiones-ext-eps/:id')
  @RequierePermiso(permisoEps('eps:modificar'))
  actualizarEps(@Param() params: RemisionIdDto, @Body() dto: EpsDto) { return this.servicio.guardarEps(dto, params.id); }

  @Get('remisiones-ext/opciones')
  @RequierePermiso(permiso('remisiones_ext:ver'))
  opciones() { return this.servicio.opciones(); }

  @Get('remisiones-ext/expedientes')
  @RequierePermiso(permiso('remisiones_ext:adicionar'))
  expedientes(@Query() query: BuscarExpedienteRemisionDto) { return this.servicio.buscarExpedientes(query.q); }

  @Get('remisiones-ext')
  @RequierePermiso(permiso('remisiones_ext:ver'))
  listar() { return this.servicio.listar(); }

  @Get('remisiones-ext/:id/notificaciones')
  @RequierePermiso(permiso('remisiones_ext:ver'))
  notificaciones(@Param() params: RemisionIdDto) { return this.servicio.notificaciones(params.id); }

  @Post('remisiones-ext/:id/notificaciones')
  @RequierePermiso(permiso('remisiones_ext:notificar'))
  notificar(@Param() params: RemisionIdDto, @Body() dto: NotificarRemisionExternaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.servicio.notificar(params.id, dto.correo, request.usuario.sub);
  }

  @Get('remisiones-ext/:id')
  @RequierePermiso(permiso('remisiones_ext:consultar'))
  buscar(@Param() params: RemisionIdDto) { return this.servicio.buscar(params.id); }

  @Post('remisiones-ext')
  @RequierePermiso(permiso('remisiones_ext:adicionar'))
  crear(@Body() dto: CrearRemisionExternaDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.servicio.crear(dto, request.usuario.sub);
  }

  @Put('remisiones-ext/:id')
  @RequierePermiso(permiso('remisiones_ext:modificar'))
  actualizar(@Param() params: RemisionIdDto, @Body() dto: RemisionExternaDto) { return this.servicio.actualizar(params.id, dto); }

  @Delete('remisiones-ext/:id')
  @HttpCode(204)
  @RequierePermiso(permiso('remisiones_ext:eliminar'))
  eliminar(@Param() params: RemisionIdDto) { return this.servicio.eliminar(params.id); }
}
