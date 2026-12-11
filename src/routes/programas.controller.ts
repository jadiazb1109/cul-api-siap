import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProgramasUseCase } from '../application/programas.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { ProgramaDto, ProgramaIdDto, ProgramaRespuestaDto } from './dto/programa.dto';
import {
  ApiActualizarPrograma,
  ApiBuscarPrograma,
  ApiCrearPrograma,
  ApiListarProgramas,
  ApiListarProgramasActivos,
  ApiProgramas,
} from '../swagger/programas.swagger';

@Controller('admin')
@ApiProgramas()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, invalido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ProgramasController {
  constructor(private readonly useCase: ProgramasUseCase) {}

  @Get('programas')
  @RequierePermiso({ pagina_id: 9, codigo: 'programas:ver' })
  @ApiListarProgramas()
  async listar(): Promise<ProgramaRespuestaDto[]> {
    const programas = await this.useCase.listar();
    return programas.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('programas-activos')
  @RequierePermiso({ pagina_id: 9, codigo: 'programas:ver' })
  @ApiListarProgramasActivos()
  async listarActivos(): Promise<ProgramaRespuestaDto[]> {
    const programas = await this.useCase.listarActivos();
    return programas.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('programas/:id')
  @RequierePermiso({ pagina_id: 9, codigo: 'programas:consultar' })
  @ApiBuscarPrograma()
  async buscar(@Param() params: ProgramaIdDto): Promise<ProgramaRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.buscar(params.id);
    return { id, descripcion, activo };
  }

  @Post('programas')
  @RequierePermiso({ pagina_id: 9, codigo: 'programas:adicionar' })
  @ApiCrearPrograma()
  async crear(@Body() dto: ProgramaDto): Promise<ProgramaRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.crear(dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }

  @Put('programas/:id')
  @RequierePermiso({ pagina_id: 9, codigo: 'programas:modificar' })
  @ApiActualizarPrograma()
  async actualizar(
    @Param() params: ProgramaIdDto,
    @Body() dto: ProgramaDto,
  ): Promise<ProgramaRespuestaDto> {
    const { id, descripcion, activo } = await this.useCase.actualizar(params.id, dto.descripcion, dto.activo);
    return { id, descripcion, activo };
  }
}
