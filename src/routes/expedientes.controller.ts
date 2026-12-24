import { Body, Controller, ForbiddenException, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { ExpedientesUseCase } from '../application/expedientes.use-case';
import { PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';
import { RemisionesExternasUseCase } from '../application/remisiones-externas.use-case';
import { SolicitudesAsesoriaUseCase } from '../application/solicitudes-asesoria.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { ExpedienteIdDto, GuardarExpedienteDto } from './dto/expediente.dto';

export const cuerpoExpediente = {
  type: 'object' as const,
  additionalProperties: false,
  required: ['periodo_id', 'estado_id', 'profesional_id', 'tipo_identificacion_id', 'numero_identificacion', 'nombre_completo'],
  properties: Object.fromEntries([
    ...['periodo_id', 'estado_id', 'profesional_id', 'tipo_identificacion_id'].map(campo => [campo, { type: 'integer', minimum: 1 }]),
    ...['estado_civil_id', 'genero_id', 'programa_id', 'acudiente_parentesco_id', 'acudiente_tipo_identificacion_id', 'info_eps'].map(campo => [campo, { type: 'integer', minimum: 1, nullable: true }]),
    ...[
      ['numero_identificacion', 40], ['lugar_expedicion_identificacion', 180], ['nombre_completo', 180],
      ['semestre', 40], ['correo', 160], ['telefono', 30], ['direccion', 250], ['info_conquien_vive', 255],
      ['acudiente_nombre_completo', 500], ['acudiente_telefono', 500],
      ['acudiente_numero_identificacion', 40], ['acudiente_correo', 500], ['acudiente_direccion', 500],
      ['info_cuantos_hijos', 10], ['info_familia_cambios_factor', 255], ['info_familia_dinamica', 255],
      ['info_seguridad_medica', 255], ['info_diagnostico', 255], ['info_tratamiento', 255],
    ].map(([campo, longitud]) => [campo, { type: 'string', maxLength: longitud, nullable: true }]),
    ['fecha_nacimiento', { type: 'string', format: 'date', nullable: true }],
    ['info_sisben', { type: 'boolean', nullable: true }],
  ]),
};

@Controller('admin')
@ApiTags('Expedientes')
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Sesión inválida o expirada' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ExpedientesController {
  constructor(
    private readonly expedientes: ExpedientesUseCase,
    private readonly solicitudes: SolicitudesAsesoriaUseCase,
    private readonly permisos: PermisosUsuarioUseCase,
    private readonly remisiones: RemisionesExternasUseCase,
  ) {}

  @Get('expedientes')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar expedientes sin información clínica detallada' })
  listar() { return this.expedientes.listar(); }

  @Get('expedientes-opciones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:ver', requiere_configuracion: true })
  @ApiOperation({ summary: 'Consultar catálogos para el expediente' })
  opciones() { return this.expedientes.opciones(); }

  @Get('expedientes/:id/estados')
  @RequierePermiso(
    { pagina_id: 12, codigo: 'expedientes:consultar', requiere_configuracion: true },
    { pagina_id: 12, codigo: 'expedientes:modificar', requiere_configuracion: true },
  )
  @ApiOperation({ summary: 'Consultar historial de estados del expediente' })
  historial(@Param() params: ExpedienteIdDto) { return this.expedientes.historial(params.id); }

  @Get('expedientes/:id/solicitudes')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar solicitudes relacionadas con el expediente' })
  async solicitudesExpediente(@Param() params: ExpedienteIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    const contexto = await this.permisos.obtener(request.usuario.sub);
    if (contexto.paginas_configuradas.includes(11) && !contexto.permisos.some(
      permiso => permiso.pagina_id === 11 && permiso.codigo === 'solicitudes_asesoria:ver',
    )) throw new ForbiddenException('No tiene permiso para ver solicitudes');
    return this.solicitudes.listarPorExpediente(params.id);
  }

  @Get('expedientes/:id/remisiones')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:consultar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Listar remisiones activas relacionadas con el expediente' })
  async remisionesExpediente(@Param() params: ExpedienteIdDto, @Req() request: Request & { usuario: JwtPayload }) {
    const contexto = await this.permisos.obtener(request.usuario.sub);
    if (!contexto.paginas_configuradas.includes(28) || !contexto.permisos.some(
      permiso => permiso.pagina_id === 28 && permiso.codigo === 'remisiones_externas:ver',
    )) throw new ForbiddenException('No tiene permiso para ver remisiones externas');
    await this.expedientes.buscar(params.id);
    return this.remisiones.listar(undefined, params.id);
  }

  @Get('expedientes/:id')
  @RequierePermiso(
    { pagina_id: 12, codigo: 'expedientes:consultar', requiere_configuracion: true },
    { pagina_id: 12, codigo: 'expedientes:modificar', requiere_configuracion: true },
  )
  @ApiOperation({ summary: 'Consultar los datos de un expediente' })
  buscar(@Param() params: ExpedienteIdDto) { return this.expedientes.buscar(params.id); }

  @Post('expedientes')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:adicionar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Crear un expediente' })
  @ApiBody({ schema: cuerpoExpediente })
  crear(@Body() datos: GuardarExpedienteDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientes.crear(datos, request.usuario.sub);
  }

  @Put('expedientes/:id')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes:modificar', requiere_configuracion: true })
  @ApiOperation({ summary: 'Modificar un expediente' })
  @ApiBody({ schema: cuerpoExpediente })
  actualizar(@Param() params: ExpedienteIdDto, @Body() datos: GuardarExpedienteDto, @Req() request: Request & { usuario: JwtPayload }) {
    return this.expedientes.actualizar(params.id, datos, request.usuario.sub);
  }
}
