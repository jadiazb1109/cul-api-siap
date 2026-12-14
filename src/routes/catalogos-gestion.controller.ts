import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { CatalogosGestionUseCase } from '../application/catalogos-gestion.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { CatalogoGestionEntity, EstadoCitaEntity, EstadoExpedienteEntity, ResultadoGestionEntity, TipoContactoEntity, TipoGestionEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { ApiCatalogoGestion } from '../swagger/catalogos-gestion.swagger';
import { CatalogoGestionDto, CatalogoGestionIdDto, ResultadoGestionDto } from './dto/catalogos-gestion.dto';

function respuesta(registro: CatalogoGestionEntity) {
  const { id, descripcion, activo } = registro;
  return { id, descripcion, activo };
}

function respuestaResultado(registro: ResultadoGestionEntity) {
  return { ...respuesta(registro), gestion: registro.gestion };
}

@Controller('admin')
@ApiTags('Tipos de gestión')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TiposGestionController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('tipos-gestion')
  @RequierePermiso({ pagina_id: 19, codigo: 'tipos_gestion:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'tipos de gestión')
  async listar() { return (await this.useCase.listar(TipoGestionEntity)).map(respuesta); }

  @Get('tipos-gestion-activos')
  @RequierePermiso({ pagina_id: 19, codigo: 'tipos_gestion:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'tipos de gestión')
  async activos() { return (await this.useCase.listar(TipoGestionEntity, true)).map(respuesta); }

  @Get('tipos-gestion/:id')
  @RequierePermiso({ pagina_id: 19, codigo: 'tipos_gestion:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un tipo de gestión')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(TipoGestionEntity, params.id)); }

  @Post('tipos-gestion')
  @RequierePermiso({ pagina_id: 19, codigo: 'tipos_gestion:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un tipo de gestión')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(TipoGestionEntity, dto)); }

  @Put('tipos-gestion/:id')
  @RequierePermiso({ pagina_id: 19, codigo: 'tipos_gestion:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un tipo de gestión')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(TipoGestionEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Tipos de contacto')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class TiposContactoController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('tipos-contacto')
  @RequierePermiso({ pagina_id: 20, codigo: 'tipos_contacto:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'tipos de contacto')
  async listar() { return (await this.useCase.listar(TipoContactoEntity)).map(respuesta); }

  @Get('tipos-contacto-activos')
  @RequierePermiso({ pagina_id: 20, codigo: 'tipos_contacto:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'tipos de contacto')
  async activos() { return (await this.useCase.listar(TipoContactoEntity, true)).map(respuesta); }

  @Get('tipos-contacto/:id')
  @RequierePermiso({ pagina_id: 20, codigo: 'tipos_contacto:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un tipo de contacto')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(TipoContactoEntity, params.id)); }

  @Post('tipos-contacto')
  @RequierePermiso({ pagina_id: 20, codigo: 'tipos_contacto:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un tipo de contacto')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(TipoContactoEntity, dto)); }

  @Put('tipos-contacto/:id')
  @RequierePermiso({ pagina_id: 20, codigo: 'tipos_contacto:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un tipo de contacto')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(TipoContactoEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Resultados de gestión')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ResultadosGestionController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('resultados-gestion')
  @RequierePermiso({ pagina_id: 21, codigo: 'resultados_gestion:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'resultados de gestión', true)
  async listar() { return (await this.useCase.listar(ResultadoGestionEntity)).map(respuestaResultado); }

  @Get('resultados-gestion-activos')
  @RequierePermiso({ pagina_id: 21, codigo: 'resultados_gestion:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'resultados de gestión', true)
  async activos() { return (await this.useCase.listar(ResultadoGestionEntity, true)).map(respuestaResultado); }

  @Get('resultados-gestion/:id')
  @RequierePermiso({ pagina_id: 21, codigo: 'resultados_gestion:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un resultado de gestión', true)
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuestaResultado(await this.useCase.buscar(ResultadoGestionEntity, params.id)); }

  @Post('resultados-gestion')
  @RequierePermiso({ pagina_id: 21, codigo: 'resultados_gestion:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un resultado de gestión', true)
  async crear(@Body() dto: ResultadoGestionDto) { return respuestaResultado(await this.useCase.crear(ResultadoGestionEntity, dto)); }

  @Put('resultados-gestion/:id')
  @RequierePermiso({ pagina_id: 21, codigo: 'resultados_gestion:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un resultado de gestión', true)
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: ResultadoGestionDto) {
    return respuestaResultado(await this.useCase.actualizar(ResultadoGestionEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Estados de cita')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadosCitaController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('estados-cita')
  @RequierePermiso({ pagina_id: 22, codigo: 'estados_citas:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'estados de cita')
  async listar() { return (await this.useCase.listar(EstadoCitaEntity)).map(respuesta); }

  @Get('estados-cita-activos')
  @RequierePermiso({ pagina_id: 22, codigo: 'estados_citas:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'estados de cita')
  async activos() { return (await this.useCase.listar(EstadoCitaEntity, true)).map(respuesta); }

  @Get('estados-cita/:id')
  @RequierePermiso({ pagina_id: 22, codigo: 'estados_citas:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un estado de cita')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(EstadoCitaEntity, params.id)); }

  @Post('estados-cita')
  @RequierePermiso({ pagina_id: 22, codigo: 'estados_citas:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un estado de cita')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(EstadoCitaEntity, dto)); }

  @Put('estados-cita/:id')
  @RequierePermiso({ pagina_id: 22, codigo: 'estados_citas:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un estado de cita')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(EstadoCitaEntity, params.id, dto));
  }
}

@Controller('admin')
@ApiTags('Estados de expediente')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class EstadosExpedienteController {
  constructor(private readonly useCase: CatalogosGestionUseCase) {}

  @Get('estados-expediente')
  @RequierePermiso({ pagina_id: 26, codigo: 'estados_expediente:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('listar', 'estados de expediente')
  async listar() { return (await this.useCase.listar(EstadoExpedienteEntity)).map(respuesta); }

  @Get('estados-expediente-activos')
  @RequierePermiso({ pagina_id: 26, codigo: 'estados_expediente:ver', requiere_configuracion: true })
  @ApiCatalogoGestion('activos', 'estados de expediente')
  async activos() { return (await this.useCase.listar(EstadoExpedienteEntity, true)).map(respuesta); }

  @Get('estados-expediente/:id')
  @RequierePermiso({ pagina_id: 26, codigo: 'estados_expediente:consultar', requiere_configuracion: true })
  @ApiCatalogoGestion('buscar', 'un estado de expediente')
  async buscar(@Param() params: CatalogoGestionIdDto) { return respuesta(await this.useCase.buscar(EstadoExpedienteEntity, params.id)); }

  @Post('estados-expediente')
  @RequierePermiso({ pagina_id: 26, codigo: 'estados_expediente:adicionar', requiere_configuracion: true })
  @ApiCatalogoGestion('crear', 'un estado de expediente')
  async crear(@Body() dto: CatalogoGestionDto) { return respuesta(await this.useCase.crear(EstadoExpedienteEntity, dto)); }

  @Put('estados-expediente/:id')
  @RequierePermiso({ pagina_id: 26, codigo: 'estados_expediente:modificar', requiere_configuracion: true })
  @ApiCatalogoGestion('actualizar', 'un estado de expediente')
  async actualizar(@Param() params: CatalogoGestionIdDto, @Body() dto: CatalogoGestionDto) {
    return respuesta(await this.useCase.actualizar(EstadoExpedienteEntity, params.id, dto));
  }
}
