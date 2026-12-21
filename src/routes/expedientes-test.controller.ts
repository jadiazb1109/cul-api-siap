import { Body, Controller, Delete, Get, Header, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ExpedientesTestUseCase } from '../application/expedientes-test.use-case';
import { JwtAuthGuard, JwtPayload } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { EnviarTestSolicitudDto, GuardarTestSolicitudDto, OpcionTestSolicitudDto, ResultadoPruebaSolicitudDto, SolicitudAsesoriaIdDto } from './dto/solicitud-asesoria.dto';

type SolicitudAutenticada = Request & { usuario: JwtPayload };

abstract class TestExpedienteControllerBase {
  constructor(protected readonly test: ExpedientesTestUseCase, private readonly profesional: boolean) {}

  @Get(':id/test')
  @Header('Cache-Control', 'no-store')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:ver', requiere_configuracion: true })
  listar(@Param() params: SolicitudAsesoriaIdDto, @Req() req: SolicitudAutenticada) {
    return this.test.listar(params.id, req.usuario.sub, this.profesional);
  }

  @Get(':id/test/opciones')
  @Header('Cache-Control', 'no-store')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:adicionar', requiere_configuracion: true })
  opciones(@Param() params: SolicitudAsesoriaIdDto, @Req() req: SolicitudAutenticada) {
    return this.test.opciones(params.id, req.usuario.sub, this.profesional);
  }

  @Get(':id/test/opciones/:pruebaId')
  @Header('Cache-Control', 'no-store')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:adicionar', requiere_configuracion: true })
  detalle(@Param() params: OpcionTestSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.detalle(params.id, params.pruebaId, req.usuario.sub, this.profesional);
  }

  @Post(':id/test')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:adicionar', requiere_configuracion: true })
  guardar(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: GuardarTestSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.guardar(params.id, datos.prueba_id, datos.respuestas, req.usuario.sub, this.profesional);
  }

  @Post(':id/test/enviar-correo')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:adicionar', requiere_configuracion: true })
  enviar(@Param() params: SolicitudAsesoriaIdDto, @Body() datos: EnviarTestSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.enviar(params.id, datos.prueba_id, datos.correo, req.headers.origin, req.usuario.sub, this.profesional);
  }

  @Get(':id/test/:respuestaId')
  @Header('Cache-Control', 'no-store')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:consultar_resultados', requiere_configuracion: true })
  resultado(@Param() params: ResultadoPruebaSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.resultado(params.id, params.respuestaId, req.usuario.sub, this.profesional);
  }

  @Get(':id/test/:respuestaId/respuestas')
  @Header('Cache-Control', 'no-store')
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:consultar', requiere_configuracion: true })
  respuestas(@Param() params: ResultadoPruebaSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.respuestas(params.id, params.respuestaId, req.usuario.sub, this.profesional);
  }

  @Delete(':id/test/:respuestaId')
  @HttpCode(204)
  @RequierePermiso({ pagina_id: 12, codigo: 'expedientes_test:eliminar', requiere_configuracion: true })
  eliminar(@Param() params: ResultadoPruebaSolicitudDto, @Req() req: SolicitudAutenticada) {
    return this.test.eliminar(params.id, params.respuestaId, req.usuario.sub, this.profesional);
  }
}

@Controller('admin/expedientes')
@ApiTags('Test de expedientes')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ExpedientesTestController extends TestExpedienteControllerBase {
  constructor(test: ExpedientesTestUseCase) { super(test, false); }
}

@Controller('admin/profesional/expedientes')
@ApiTags('Test de expedientes del profesional')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, PermisosGuard)
export class ProfesionalExpedientesTestController extends TestExpedienteControllerBase {
  constructor(test: ExpedientesTestUseCase) { super(test, true); }
}
