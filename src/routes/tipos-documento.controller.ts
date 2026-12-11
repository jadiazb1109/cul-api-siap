import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { TiposDocumentoUseCase } from '../application/tipos-documento.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { TipoDocumentoDto, TipoDocumentoIdDto, TipoDocumentoRespuestaDto } from './dto/tipo-documento.dto';
import {
  ApiActualizarTipoDocumento,
  ApiBuscarTipoDocumento,
  ApiCrearTipoDocumento,
  ApiListarTiposDocumento,
  ApiListarTiposDocumentoActivos,
  ApiTiposDocumento,
} from '../swagger/tipos-documento.swagger';

@Controller('admin')
@ApiTiposDocumento()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TiposDocumentoController {
  constructor(private readonly useCase: TiposDocumentoUseCase) {}

  @Get('tipos-documento')
  @RequierePermiso({ pagina_id: 16, codigo: 'tipos_documentos:ver' })
  @ApiListarTiposDocumento()
  async listar(): Promise<TipoDocumentoRespuestaDto[]> {
    const tipos = await this.useCase.listar();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-documento-activos')
  @RequierePermiso({ pagina_id: 16, codigo: 'tipos_documentos:ver' })
  @ApiListarTiposDocumentoActivos()
  async listarActivos(): Promise<TipoDocumentoRespuestaDto[]> {
    const tipos = await this.useCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-documento/:id')
  @RequierePermiso({ pagina_id: 16, codigo: 'tipos_documentos:consultar' })
  @ApiBuscarTipoDocumento()
  async buscar(@Param() params: TipoDocumentoIdDto): Promise<TipoDocumentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('tipos-documento')
  @RequierePermiso({ pagina_id: 16, codigo: 'tipos_documentos:adicionar' })
  @ApiCrearTipoDocumento()
  async crear(@Body() dto: TipoDocumentoDto): Promise<TipoDocumentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('tipos-documento/:id')
  @RequierePermiso({ pagina_id: 16, codigo: 'tipos_documentos:modificar' })
  @ApiActualizarTipoDocumento()
  async actualizar(
    @Param() params: TipoDocumentoIdDto,
    @Body() dto: TipoDocumentoDto,
  ): Promise<TipoDocumentoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
