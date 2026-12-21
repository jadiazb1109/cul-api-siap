import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { CatalogosGestionUseCase } from '../application/catalogos-gestion.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CatalogoGestionEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { EstadoCivilEntity, GeneroEntity, ParentescoEntity } from '../infrastructure/db/entities/catalogos-persona.entity';
import { ApiCatalogoGestion } from '../swagger/catalogos-gestion.swagger';
import { CatalogoGestionDto, CatalogoGestionIdDto } from './dto/catalogos-gestion.dto';

function respuesta(registro: CatalogoGestionEntity) {
  const { id, descripcion, activo } = registro;
  return { id, descripcion, activo };
}

@Controller('admin')
@ApiTags('Estados civiles')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadosCivilController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('estados-civil')
  @RequierePermiso({ pagina_id: 24, codigo: 'estados_civil:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'estados civiles')
  async listar() { return (await this.useCase.listar(EstadoCivilEntity)).map(respuesta); }

  @Get('estados-civil-activos')
  @RequierePermiso({ pagina_id: 24, codigo: 'estados_civil:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'estados civiles')
  async activos() { return (await this.useCase.listar(EstadoCivilEntity, true)).map(respuesta); }

  @Get('estados-civil/:id')
  @RequierePermiso({ pagina_id: 24, codigo: 'estados_civil:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un estado civil')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(EstadoCivilEntity, params.id)); }

  @Post('estados-civil')
  @RequierePermiso({ pagina_id: 24, codigo: 'estados_civil:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un estado civil')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(EstadoCivilEntity, dto)); }

  @Put('estados-civil/:id')
  @RequierePermiso({ pagina_id: 24, codigo: 'estados_civil:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un estado civil')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(EstadoCivilEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Géneros')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class GenerosController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('generos')
  @RequierePermiso({ pagina_id: 25, codigo: 'generos:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'géneros')
  async listar() { return (await this.useCase.listar(GeneroEntity)).map(respuesta); }

  @Get('generos-activos')
  @RequierePermiso({ pagina_id: 25, codigo: 'generos:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'géneros')
  async activos() { return (await this.useCase.listar(GeneroEntity, true)).map(respuesta); }

  @Get('generos/:id')
  @RequierePermiso({ pagina_id: 25, codigo: 'generos:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un género')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(GeneroEntity, params.id)); }

  @Post('generos')
  @RequierePermiso({ pagina_id: 25, codigo: 'generos:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un género')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(GeneroEntity, dto)); }

  @Put('generos/:id')
  @RequierePermiso({ pagina_id: 25, codigo: 'generos:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un género')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(GeneroEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Parentescos')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ParentescosController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('parentescos')
  @RequierePermiso({ pagina_id: 29, codigo: 'parentescos:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'parentescos')
  async listar() { return (await this.useCase.listar(ParentescoEntity)).map(respuesta); }

  @Get('parentescos-activos')
  @RequierePermiso({ pagina_id: 29, codigo: 'parentescos:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'parentescos')
  async activos() { return (await this.useCase.listar(ParentescoEntity, true)).map(respuesta); }

  @Get('parentescos/:id')
  @RequierePermiso({ pagina_id: 29, codigo: 'parentescos:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un parentesco')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(ParentescoEntity, params.id)); }

  @Post('parentescos')
  @RequierePermiso({ pagina_id: 29, codigo: 'parentescos:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un parentesco')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(ParentescoEntity, dto)); }

  @Put('parentescos/:id')
  @RequierePermiso({ pagina_id: 29, codigo: 'parentescos:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un parentesco')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(ParentescoEntity, params.id, dto));
  }
}
