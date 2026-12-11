import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { TiposRemisionUseCase } from '../application/tipos-remision.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { TipoRemisionDto, TipoRemisionIdDto, TipoRemisionRespuestaDto } from './dto/tipo-remision.dto';
import {
  ApiActualizarTipoRemision,
  ApiBuscarTipoRemision,
  ApiCrearTipoRemision,
  ApiListarTiposRemision,
  ApiListarTiposRemisionActivos,
  ApiTiposRemision,
} from '../swagger/tipos-remision.swagger';

@Controller('admin')
@ApiTiposRemision()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TiposRemisionController {
  constructor(private readonly useCase: TiposRemisionUseCase) {}

  @Get('tipos-remision')
  @RequierePermiso({ pagina_id: 7, codigo: 'tipos_remision:ver' })
  @ApiListarTiposRemision()
  async listar(): Promise<TipoRemisionRespuestaDto[]> {
    const tipos = await this.useCase.listar();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-remision-activos')
  @RequierePermiso({ pagina_id: 7, codigo: 'tipos_remision:ver' })
  @ApiListarTiposRemisionActivos()
  async listarActivos(): Promise<TipoRemisionRespuestaDto[]> {
    const tipos = await this.useCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-remision/:id')
  @RequierePermiso({ pagina_id: 7, codigo: 'tipos_remision:consultar' })
  @ApiBuscarTipoRemision()
  async buscar(@Param() params: TipoRemisionIdDto): Promise<TipoRemisionRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('tipos-remision')
  @RequierePermiso({ pagina_id: 7, codigo: 'tipos_remision:adicionar' })
  @ApiCrearTipoRemision()
  async crear(@Body() dto: TipoRemisionDto): Promise<TipoRemisionRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('tipos-remision/:id')
  @RequierePermiso({ pagina_id: 7, codigo: 'tipos_remision:modificar' })
  @ApiActualizarTipoRemision()
  async actualizar(
    @Param() params: TipoRemisionIdDto,
    @Body() dto: TipoRemisionDto,
  ): Promise<TipoRemisionRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
