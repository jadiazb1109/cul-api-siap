import { Body, CanActivate, Controller, Delete, ExecutionContext, Get, HttpCode, Injectable, Param, Post, Put, Query, Req, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { ProfesionalActualUseCase } from '../application/profesional-actual.use-case';
import { RemisionesExternasDocumentosUseCase } from '../application/remisiones-externas-documentos.use-case';
import { RemisionesExternasUseCase } from '../application/remisiones-externas.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { BuscarExpedienteRemisionDto, CrearRemisionExternaDto, NotificarRemisionExternaDto, RemisionDocumentoParamsDto, RemisionDocumentoRemisionParamsDto, RemisionExternaDto, RemisionIdDto } from './dto/remisiones-externas.dto';
import { CrearSolicitudDocumentoDto } from './dto/solicitud-documento.dto';

type SolicitudAutenticada = Request & { usuario: JwtPayload };
const permiso = (codigo: string) => ({ pagina_id: 28, codigo, requiere_configuracion: true });

@Injectable()
export class ProfesionalRemisionesGuard implements CanActivate {
  constructor(private readonly profesional: ProfesionalActualUseCase) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SolicitudAutenticada>();
    await this.profesional.exigirProfesional(request.usuario.sub);
    return true;
  }
}

@Controller('admin/profesional/remisiones-externas')
@ApiTags('Remisiones externas del profesional')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard, ProfesionalRemisionesGuard)
export class ProfesionalRemisionesExternasController {
  constructor(private readonly remisiones: RemisionesExternasUseCase, private readonly documentos: RemisionesExternasDocumentosUseCase) {}

  @Get('opciones')
  @RequierePermiso(permiso('remisiones_externas:ver'))
  opciones() { return this.remisiones.opciones(); }

  @Get('expedientes')
  @RequierePermiso(permiso('remisiones_externas:adicionar'))
  expedientes(@Query() query: BuscarExpedienteRemisionDto) { return this.remisiones.buscarExpedientes(query.q); }

  @Get('documentos/tipos')
  @RequierePermiso(permiso('remisiones_externas_documentos:adicionar'))
  tipos() { return this.documentos.tiposActivos(); }

  @Get()
  listar(@Req() request: SolicitudAutenticada) { return this.remisiones.listar(request.usuario.sub); }

  @Post()
  @RequierePermiso(permiso('remisiones_externas:adicionar'))
  crear(@Body() dto: CrearRemisionExternaDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.crear(dto, request.usuario.sub);
  }

  @Get(':id/notificaciones')
  @RequierePermiso(permiso('remisiones_externas:ver'))
  notificaciones(@Param() params: RemisionIdDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.notificaciones(params.id, request.usuario.sub);
  }

  @Post(':id/notificaciones')
  @RequierePermiso(permiso('remisiones_externas:notificar'))
  notificar(@Param() params: RemisionIdDto, @Body() dto: NotificarRemisionExternaDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.notificar(params.id, dto.correo, request.usuario.sub, request.usuario.sub);
  }

  @Get(':remisionId/documentos')
  @RequierePermiso(permiso('remisiones_externas_documentos:ver'))
  listarDocumentos(@Param() params: RemisionDocumentoRemisionParamsDto, @Req() request: SolicitudAutenticada) {
    return this.documentos.listar(params.remisionId, request.usuario.sub);
  }

  @Post(':remisionId/documentos')
  @RequierePermiso(permiso('remisiones_externas_documentos:adicionar'))
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  crearDocumento(@Param() params: RemisionDocumentoRemisionParamsDto, @Body() dto: CrearSolicitudDocumentoDto,
    @Req() request: SolicitudAutenticada, @UploadedFile() archivo?: Express.Multer.File) {
    return this.documentos.crear(params.remisionId, dto, archivo, request.usuario.sub, request.usuario.sub);
  }

  @Get(':remisionId/documentos/:id/contenido')
  @RequierePermiso(permiso('remisiones_externas_documentos:ver'))
  async contenido(@Param() params: RemisionDocumentoParamsDto, @Req() request: SolicitudAutenticada,
    @Res({ passthrough: true }) response: Response) {
    const archivo = await this.documentos.contenido(params.remisionId, params.id, request.usuario.sub);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    return new StreamableFile(archivo.contenido, {
      type: archivo.mime,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(archivo.nombre)}`,
    });
  }

  @Delete(':remisionId/documentos/:id')
  @HttpCode(204)
  @RequierePermiso(permiso('remisiones_externas_documentos:eliminar'))
  eliminarDocumento(@Param() params: RemisionDocumentoParamsDto, @Req() request: SolicitudAutenticada) {
    return this.documentos.eliminar(params.remisionId, params.id, request.usuario.sub);
  }

  @Get(':id')
  @RequierePermiso(permiso('remisiones_externas:consultar'))
  buscar(@Param() params: RemisionIdDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.buscar(params.id, request.usuario.sub);
  }

  @Put(':id')
  @RequierePermiso(permiso('remisiones_externas:modificar'))
  actualizar(@Param() params: RemisionIdDto, @Body() dto: RemisionExternaDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.actualizar(params.id, dto, request.usuario.sub);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequierePermiso(permiso('remisiones_externas:eliminar'))
  eliminar(@Param() params: RemisionIdDto, @Req() request: SolicitudAutenticada) {
    return this.remisiones.eliminar(params.id, request.usuario.sub);
  }
}
