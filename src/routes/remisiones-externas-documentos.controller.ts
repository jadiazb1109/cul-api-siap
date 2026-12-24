import { Body, Controller, Delete, Get, HttpCode, Param, Post, Req, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { RemisionesExternasDocumentosUseCase } from '../application/remisiones-externas-documentos.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { RemisionDocumentoParamsDto, RemisionDocumentoRemisionParamsDto } from './dto/remisiones-externas.dto';
import { CrearSolicitudDocumentoDto } from './dto/solicitud-documento.dto';

const permiso = (codigo: string) => ({ pagina_id: 28, codigo, requiere_configuracion: true });

@ApiTags('Documentos de remisiones externas')
@ApiBearerAuth('bearer')
@Controller('admin/remisiones-externas')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class RemisionesExternasDocumentosController {
  constructor(private readonly documentos: RemisionesExternasDocumentosUseCase) {}

  @Get('documentos/tipos')
  @RequierePermiso(permiso('remisiones_externas_documentos:adicionar'))
  @ApiOperation({ summary: 'Listar tipos de documento activos' })
  tipos() { return this.documentos.tiposActivos(); }

  @Get(':remisionId/documentos')
  @RequierePermiso(permiso('remisiones_externas_documentos:ver'))
  @ApiOperation({ summary: 'Listar documentos de la remisión' })
  listar(@Param() params: RemisionDocumentoRemisionParamsDto) { return this.documentos.listar(params.remisionId); }

  @Post(':remisionId/documentos')
  @RequierePermiso(permiso('remisiones_externas_documentos:adicionar'))
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Cargar documento de hasta 20 MB' })
  @ApiBody({ schema: { type: 'object', required: ['tipo_id', 'archivo'], properties: {
    tipo_id: { type: 'integer' }, descripcion: { type: 'string', maxLength: 500 }, archivo: { type: 'string', format: 'binary' },
  } } })
  crear(@Param() params: RemisionDocumentoRemisionParamsDto, @Body() datos: CrearSolicitudDocumentoDto,
    @Req() request: Request & { usuario: JwtPayload }, @UploadedFile() archivo?: Express.Multer.File) {
    return this.documentos.crear(params.remisionId, datos, archivo, request.usuario.sub);
  }

  @Get(':remisionId/documentos/:id/contenido')
  @RequierePermiso(permiso('remisiones_externas_documentos:ver'))
  @ApiOperation({ summary: 'Obtener el archivo de la remisión' })
  async contenido(@Param() params: RemisionDocumentoParamsDto, @Res({ passthrough: true }) response: Response) {
    const archivo = await this.documentos.contenido(params.remisionId, params.id);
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
  @ApiOperation({ summary: 'Desactivar un documento de la remisión' })
  eliminar(@Param() params: RemisionDocumentoParamsDto) {
    return this.documentos.eliminar(params.remisionId, params.id);
  }
}
