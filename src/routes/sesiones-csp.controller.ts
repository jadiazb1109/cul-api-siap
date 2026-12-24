import { Body, CanActivate, Controller, Delete, ExecutionContext, ForbiddenException, Get, HttpCode, Injectable, NotFoundException, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { SesionesCspUseCase } from '../application/sesiones-csp.use-case';
import { ProfesionalActualUseCase } from '../application/profesional-actual.use-case';
import { PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';
import { CatalogosGestionUseCase } from '../application/catalogos-gestion.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { EstadoSesionCspEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { BuscarExpedienteRemisionDto } from './dto/remisiones-externas.dto';
import { CatalogoGestionDto, CatalogoGestionIdDto } from './dto/catalogos-gestion.dto';
import { CrearCspDto, CspIdDto, CspSesionIdDto, GuardarCspDto, GuardarSesionCspDto } from './dto/sesiones-csp.dto';

export type Autenticada = Request & { usuario: JwtPayload };
const permiso = (pagina_id: number, codigo: string) => ({ pagina_id, codigo, requiere_configuracion: true });
export const profesional = (req: Autenticada) => req.originalUrl.toLowerCase().startsWith('/api/admin/profesional/sesiones-csp') ? req.usuario.sub : undefined;

@Injectable()
export class AccesoCspGuard implements CanActivate {
  constructor(private readonly actual: ProfesionalActualUseCase) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Autenticada>();
    if (profesional(req) !== undefined) await this.actual.exigirProfesional(req.usuario.sub);
    return true;
  }
}

@Injectable()
export class AccesoSesionesCspGuard implements CanActivate {
  constructor(private readonly permisos: PermisosUsuarioUseCase) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Autenticada>();
    if (profesional(req) !== undefined) return true;
    const permisos = await this.permisos.obtener(req.usuario.sub);
    if (!permisos.paginas_configuradas.includes(32) || !permisos.permisos.some(p => p.pagina_id === 32 && p.codigo === 'sesiones_csp:ver')) {
      throw new ForbiddenException('No tiene permiso para ver registros CSP.');
    }
    return true;
  }
}

@Controller('admin/estados-sesiones-csp')
@ApiTags('Estados de sesiones CSP')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadosSesionesCspController {
  constructor(private readonly catalogos: CatalogosGestionUseCase) {}
  @Get() @RequierePermiso(permiso(31, 'estados_sesiones_csp:ver'))
  listar() { return this.catalogos.listar(EstadoSesionCspEntity); }
  @Get(':id') @RequierePermiso(permiso(31, 'estados_sesiones_csp:consultar'))
  buscar(@Param() params: CatalogoGestionIdDto) { return this.catalogos.buscar(EstadoSesionCspEntity, params.id); }
  @Post() @RequierePermiso(permiso(31, 'estados_sesiones_csp:adicionar'))
  crear(@Body() datos: CatalogoGestionDto) { return this.catalogos.crear(EstadoSesionCspEntity, datos); }
  @Put(':id') @RequierePermiso(permiso(31, 'estados_sesiones_csp:modificar'))
  actualizar(@Param() params: CatalogoGestionIdDto, @Body() datos: CatalogoGestionDto) {
    return this.catalogos.actualizar(EstadoSesionCspEntity, params.id, datos);
  }
}

@Controller(['admin/sesiones-csp', 'admin/profesional/sesiones-csp'])
@ApiTags('Sesiones CSP')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard, AccesoCspGuard)
export class SesionesCspController {
  constructor(private readonly servicio: SesionesCspUseCase) {}
  @Get('opciones') @UseGuards(AccesoSesionesCspGuard)
  opciones() { return this.servicio.opciones(); }
  @Get('expedientes') @RequierePermiso(permiso(32, 'sesiones_csp:adicionar'))
  expedientes(@Query() query: BuscarExpedienteRemisionDto) { return this.servicio.buscarExpedientes(query.q); }
  @Get('expedientes/:id') @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(12, 'expedientes:consultar'))
  listarExpediente(@Param() params: CspIdDto, @Req() req: Autenticada) {
    return this.servicio.listar(profesional(req), params.id);
  }
  @Get() @UseGuards(AccesoSesionesCspGuard)
  listar(@Req() req: Autenticada) { return this.servicio.listar(profesional(req)); }
  @Post() @RequierePermiso(permiso(32, 'sesiones_csp:adicionar'))
  crear(@Body() datos: CrearCspDto, @Req() req: Autenticada) { return this.servicio.crear(datos, req.usuario.sub); }
  @Get(':id/estados') @RequierePermiso(permiso(32, 'sesiones_csp:consultar'))
  historial(@Param() params: CspIdDto, @Req() req: Autenticada) { return this.servicio.historial(params.id, profesional(req)); }
  @Get(':id/sesiones') @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(32, 'sesiones_csp_sesiones:ver'))
  sesiones(@Param() params: CspIdDto, @Req() req: Autenticada) { return this.servicio.sesiones(params.id, profesional(req)); }
  @Get(':id/sesiones/:sesionId') @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(32, 'sesiones_csp_sesiones:consultar'))
  async sesion(@Param() params: CspSesionIdDto, @Req() req: Autenticada) {
    const sesiones: { id: number }[] = await this.servicio.sesiones(params.id, profesional(req));
    const sesion = sesiones.find(item => item.id === params.sesionId);
    if (!sesion) throw new NotFoundException('La sesión no existe.');
    return sesion;
  }
  @Post(':id/sesiones') @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(32, 'sesiones_csp_sesiones:adicionar'))
  crearSesion(@Param() params: CspIdDto, @Body() datos: GuardarSesionCspDto, @Req() req: Autenticada) {
    return this.servicio.guardarSesion(params.id, datos, req.usuario.sub, profesional(req));
  }
  @Put(':id/sesiones/:sesionId') @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(32, 'sesiones_csp_sesiones:modificar'))
  actualizarSesion(@Param() params: CspSesionIdDto, @Body() datos: GuardarSesionCspDto, @Req() req: Autenticada) {
    return this.servicio.guardarSesion(params.id, datos, req.usuario.sub, profesional(req), params.sesionId);
  }
  @Delete(':id/sesiones/:sesionId') @HttpCode(204) @UseGuards(AccesoSesionesCspGuard) @RequierePermiso(permiso(32, 'sesiones_csp_sesiones:eliminar'))
  eliminarSesion(@Param() params: CspSesionIdDto, @Req() req: Autenticada) {
    return this.servicio.eliminarSesion(params.id, params.sesionId, profesional(req));
  }
  @Get(':id/edicion') @RequierePermiso(permiso(32, 'sesiones_csp:modificar'))
  editar(@Param() params: CspIdDto, @Req() req: Autenticada) { return this.servicio.buscar(params.id, profesional(req)); }
  @Get(':id') @RequierePermiso(permiso(32, 'sesiones_csp:consultar'))
  buscar(@Param() params: CspIdDto, @Req() req: Autenticada) { return this.servicio.buscar(params.id, profesional(req)); }
  @Put(':id') @RequierePermiso(permiso(32, 'sesiones_csp:modificar'))
  actualizar(@Param() params: CspIdDto, @Body() datos: GuardarCspDto, @Req() req: Autenticada) {
    return this.servicio.actualizar(params.id, datos, req.usuario.sub, profesional(req));
  }
  @Delete(':id') @HttpCode(204) @RequierePermiso(permiso(32, 'sesiones_csp:eliminar'))
  eliminar(@Param() params: CspIdDto, @Req() req: Autenticada) { return this.servicio.eliminar(params.id, profesional(req)); }
}
