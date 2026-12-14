import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { ExpedientesDocumentosUseCase } from '../application/expedientes-documentos.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CrearSolicitudDocumentoDto } from './dto/solicitud-documento.dto';

@ApiTags('Documentos de expedientes')
@ApiBearerAuth('bearer')
@Controller('admin/expedientes')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ExpedientesDocumentosController {
  constructor(private readonly documentos: ExpedientesDocumentosUseCase) {}

  @Get('documentos/tipos')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_documentos:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar tipos de documento activos' })
  tipos() { return this.documentos.tiposActivos(); }

  @Get(':expedienteId/documentos')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_documentos:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar documentos del expediente' })
  listar(@Param('expedienteId', ParseIntPipe) expedienteId: number) { return this.documentos.listar(expedienteId); }

  @Post(':expedienteId/documentos')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_documentos:adicionar', requiere_configuracion: true })
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Cargar documento de hasta 20 MB' })
  @ApiBody({ schema: { type: 'object', required: ['tipo_id', 'archivo'], properties: {
    tipo_id: { type: 'integer' }, descripcion: { type: 'string', maxLength: 500 }, archivo: { type: 'string', format: 'binary' },
  } } })
  crear(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Body() datos: CrearSolicitudDocumentoDto, @Req() request: Request & { usuario: JwtPayload }, @UploadedFile() archivo?: Express.Multer.File) {
    return this.documentos.crear(expedienteId, datos, archivo, request.usuario.sub);
  }

  @Get(':expedienteId/documentos/:id/contenido')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_documentos:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Obtener el archivo del expediente' })
  async contenido(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Param('id', ParseIntPipe) id: number, @Res({ passthrough: true }) response: Response) {
    const archivo = await this.documentos.contenido(expedienteId, id);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    return new StreamableFile(archivo.contenido, {
      type: archivo.mime,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(archivo.nombre)}`,
    });
  }

  @Delete(':expedienteId/documentos/:id')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_documentos:eliminar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Desactivar un documento del expediente' })
  eliminar(@Param('expedienteId', ParseIntPipe) expedienteId: number, @Param('id', ParseIntPipe) id: number) {
    return this.documentos.eliminar(expedienteId, id);
  }
}
