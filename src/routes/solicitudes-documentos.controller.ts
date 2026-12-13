import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { SolicitudesDocumentosUseCase } from '../application/solicitudes-documentos.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CrearSolicitudDocumentoDto } from './dto/solicitud-documento.dto';

@ApiTags('Documentos de solicitudes')
@ApiBearerAuth('bearer')
@Controller('admin/solicitudes-asesoria')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class SolicitudesDocumentosController {
  constructor(private readonly documentos: SolicitudesDocumentosUseCase) {}

  @Get('documentos/tipos')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_documentos:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar tipos de documento activos' })
  tipos() {
    return this.documentos.tiposActivos();
  }

  @Get(':solicitudId/documentos')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_documentos:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar documentos activos y eliminados de una solicitud' })
  listar(@Param('solicitudId', ParseIntPipe) solicitudId: number) {
    return this.documentos.listar(solicitudId);
  }

  @Post(':solicitudId/documentos')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_documentos:adicionar', requiere_configuracion: true })
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Cargar documento de hasta 20 MB' })
  @ApiBody({ schema: { type: 'object', required: ['tipo_id', 'archivo'], properties: {
    tipo_id: { type: 'integer' }, descripcion: { type: 'string', maxLength: 500 }, archivo: { type: 'string', format: 'binary' },
  } } })
  crear(@Param('solicitudId', ParseIntPipe) solicitudId: number, @Body() datos: CrearSolicitudDocumentoDto, @Req() request: Request & { usuario: JwtPayload }, @UploadedFile() archivo?: Express.Multer.File) {
    return this.documentos.crear(solicitudId, datos, archivo, request.usuario.sub);
  }

  @Get(':solicitudId/documentos/:id/contenido')
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_documentos:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Obtener el archivo de un documento' })
  async contenido(@Param('solicitudId', ParseIntPipe) solicitudId: number, @Param('id', ParseIntPipe) id: number, @Res({ passthrough: true }) response: Response) {
    const archivo = await this.documentos.contenido(solicitudId, id);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    return new StreamableFile(archivo.contenido, {
      type: archivo.mime,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(archivo.nombre)}`,
    });
  }

  @Delete(':solicitudId/documentos/:id')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 11, codigo: 'solicitudes_documentos:eliminar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Marcar un documento como eliminado, conservando el archivo' })
  eliminar(@Param('solicitudId', ParseIntPipe) solicitudId: number, @Param('id', ParseIntPipe) id: number) {
    return this.documentos.eliminar(solicitudId, id);
  }
}
