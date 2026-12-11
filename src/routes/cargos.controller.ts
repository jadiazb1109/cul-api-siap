import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { CargosUseCase } from '../application/cargos.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CargoDto, CargoIdDto, CargoRespuestaDto } from './dto/cargo.dto';
import {
  ApiActualizarCargo,
  ApiBuscarCargo,
  ApiCrearCargo,
  ApiListarCargos,
  ApiListarCargosActivos,
  ApiCargos,
} from '../swagger/cargos.swagger';

@Controller('admin')
@ApiCargos()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class CargosController {
  constructor(private readonly useCase: CargosUseCase) {}

  @Get('cargos')
  @RequierePermiso({ pagina_id: 14, codigo: 'cargos:ver' })
  @ApiListarCargos()
  async listar(): Promise<CargoRespuestaDto[]> {
    const cargos = await this.useCase.listar();
    return cargos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('cargos-activos')
  @RequierePermiso({ pagina_id: 14, codigo: 'cargos:ver' })
  @ApiListarCargosActivos()
  async listarActivos(): Promise<CargoRespuestaDto[]> {
    const cargos = await this.useCase.listarActivos();
    return cargos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('cargos/:id')
  @RequierePermiso({ pagina_id: 14, codigo: 'cargos:consultar' })
  @ApiBuscarCargo()
  async buscar(@Param() params: CargoIdDto): Promise<CargoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('cargos')
  @RequierePermiso({ pagina_id: 14, codigo: 'cargos:adicionar' })
  @ApiCrearCargo()
  async crear(@Body() dto: CargoDto): Promise<CargoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('cargos/:id')
  @RequierePermiso({ pagina_id: 14, codigo: 'cargos:modificar' })
  @ApiActualizarCargo()
  async actualizar(
    @Param() params: CargoIdDto,
    @Body() dto: CargoDto,
  ): Promise<CargoRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
