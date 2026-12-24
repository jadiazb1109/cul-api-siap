import { Body, Controller, Delete, Get, HttpCode, Param, Post, Req, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { Response } from 'express';
import { CspDocumentosUseCase } from '../application/csp-documentos.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CrearSolicitudDocumentoDto } from './dto/solicitud-documento.dto';
import { AccesoCspGuard, AccesoSesionesCspGuard, Autenticada, profesional } from './sesiones-csp.controller';

class CspDocumentoCspParamsDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  cspId: number;
}

class CspDocumentoParamsDto extends CspDocumentoCspParamsDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

const permiso = (accion: string) => ({ pagina_id: 32, codigo: `sesiones_csp_documentos:${accion}`, requiere_configuracion: true });

@ApiTags('Documentos CSP')
@ApiBearerAuth('bearer')
@Controller(['admin/sesiones-csp', 'admin/profesional/sesiones-csp'])
@UseGuards(JwtAuthGuard, PermisosGuard, AccesoCspGuard, AccesoSesionesCspGuard)
export class CspDocumentosController {
  constructor(private readonly documentos: CspDocumentosUseCase) {}

  @Get('documentos/tipos') @RequierePermiso(permiso('adicionar'))
  @ApiOperation({ summary: 'Listar tipos de documento activos' })
  tipos() { return this.documentos.tiposActivos(); }

  @Get(':cspId/documentos') @RequierePermiso(permiso('ver'))
  @ApiOperation({ summary: 'Listar documentos del CSP' })
  listar(@Param() params: CspDocumentoCspParamsDto, @Req() req: Autenticada) {
    return this.documentos.listar(params.cspId, profesional(req));
  }

  @Post(':cspId/documentos') @RequierePermiso(permiso('adicionar'))
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Cargar documento de hasta 20 MB' })
  @ApiBody({ schema: { type: 'object', required: ['tipo_id', 'archivo'], properties: {
    tipo_id: { type: 'integer' }, descripcion: { type: 'string', maxLength: 500 }, archivo: { type: 'string', format: 'binary' },
  } } })
  crear(@Param() params: CspDocumentoCspParamsDto, @Body() datos: CrearSolicitudDocumentoDto,
    @Req() req: Autenticada, @UploadedFile() archivo?: Express.Multer.File) {
    return this.documentos.crear(params.cspId, datos, archivo, req.usuario.sub, profesional(req));
  }

  @Get(':cspId/documentos/:id/contenido') @RequierePermiso(permiso('ver'))
  @ApiOperation({ summary: 'Obtener el archivo del CSP' })
  async contenido(@Param() params: CspDocumentoParamsDto, @Req() req: Autenticada, @Res({ passthrough: true }) response: Response) {
    const archivo = await this.documentos.contenido(params.cspId, params.id, profesional(req));
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    return new StreamableFile(archivo.contenido, {
      type: archivo.mime,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(archivo.nombre)}`,
    });
  }

  @Delete(':cspId/documentos/:id') @HttpCode(204) @RequierePermiso(permiso('eliminar'))
  @ApiOperation({ summary: 'Desactivar un documento del CSP' })
  eliminar(@Param() params: CspDocumentoParamsDto, @Req() req: Autenticada) {
    return this.documentos.eliminar(params.cspId, params.id, profesional(req));
  }
}
