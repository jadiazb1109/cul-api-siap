import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { MotivosSolicitudUseCase } from '../application/motivos-solicitud.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { MotivoSolicitudDto, MotivoSolicitudIdDto, MotivoSolicitudRespuestaDto } from './dto/motivo-solicitud.dto';
import { ApiActualizarMotivoSolicitud, ApiBuscarMotivoSolicitud, ApiCrearMotivoSolicitud, ApiListarMotivosSolicitud, ApiMotivosSolicitud } from '../swagger/motivos-solicitud.swagger';

@Controller('admin')
@ApiMotivosSolicitud()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class MotivosSolicitudController {
  constructor(private readonly useCase: MotivosSolicitudUseCase) {}

  @Get('motivos-solicitud')
  @RequierePermiso({ pagina_id: 17, codigo: 'motivos_solicitud:ver' })
  @ApiListarMotivosSolicitud()
  async listar(): Promise<MotivoSolicitudRespuestaDto[]> {
    return (await this.useCase.listar()).map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('motivos-solicitud-activos')
  @RequierePermiso({ pagina_id: 17, codigo: 'motivos_solicitud:ver' })
  @ApiListarMotivosSolicitud(true)
  async listarActivos(): Promise<MotivoSolicitudRespuestaDto[]> {
    return (await this.useCase.listarActivos()).map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('motivos-solicitud/:id')
  @RequierePermiso({ pagina_id: 17, codigo: 'motivos_solicitud:consultar' })
  @ApiBuscarMotivoSolicitud()
  async buscar(@Param() params: MotivoSolicitudIdDto): Promise<MotivoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('motivos-solicitud')
  @RequierePermiso({ pagina_id: 17, codigo: 'motivos_solicitud:adicionar' })
  @ApiCrearMotivoSolicitud()
  async crear(@Body() dto: MotivoSolicitudDto): Promise<MotivoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('motivos-solicitud/:id')
  @RequierePermiso({ pagina_id: 17, codigo: 'motivos_solicitud:modificar' })
  @ApiActualizarMotivoSolicitud()
  async actualizar(@Param() params: MotivoSolicitudIdDto, @Body() dto: MotivoSolicitudDto): Promise<MotivoSolicitudRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
