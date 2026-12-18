import { Body, Controller, Get, Header, HttpCode, Param, Post } from '@nestjs/common';
import { TiposSolicitudUseCase } from '../application/tipos-solicitud.use-case';
import { ApiGeneral } from '../swagger/general.swagger';
import { ApiListarTiposSolicitudActivos } from '../swagger/tipos-solicitud.swagger';
import { TipoSolicitudRespuestaDto } from './dto/tipo-solicitud.dto';
import { TiposRemisionUseCase } from '../application/tipos-remision.use-case';
import { TipoRemisionRespuestaDto } from './dto/tipo-remision.dto';
import { ApiListarTiposRemisionActivos } from '../swagger/tipos-remision.swagger';
import { PoblacionesUseCase } from '../application/poblaciones.use-case';
import { PoblacionRespuestaDto, PoblacionCategoriaDto } from './dto/poblacion.dto';
import { ApiListarPoblacionesActivas } from '../swagger/poblaciones.swagger';
import { ProgramasUseCase } from '../application/programas.use-case';
import { ProgramaRespuestaDto } from './dto/programa.dto';
import { ApiListarProgramasActivos } from '../swagger/programas.swagger';
import { DepartamentosUseCase } from '../application/departamentos.use-case';
import { DepartamentoRespuestaDto } from './dto/departamento.dto';
import { ApiListarDepartamentosActivos } from '../swagger/departamentos.swagger';
import { TiposIdentificacionUseCase } from '../application/tipos-identificacion.use-case';
import { TipoIdentificacionRespuestaDto } from './dto/tipo-identificacion.dto';
import { ApiListarTiposIdentificacionActivos } from '../swagger/tipos-identificacion.swagger';
import { SolicitudesAsesoriaUseCase } from '../application/solicitudes-asesoria.use-case';
import { CrearSolicitudAsesoriaDto, PruebaSolicitudIdDto, ResponderTestInvitacionDto, TokenTestSolicitudDto } from './dto/solicitud-asesoria.dto';
import { ApiConsultarInvitacionTest, ApiCrearSolicitudAsesoria, ApiPruebaSolicitud, ApiResponderInvitacionTest } from '../swagger/solicitudes-asesoria.swagger';
@Controller('general')
@ApiGeneral()
export class GeneralController {
  constructor(
    private readonly tiposSolicitudUseCase: TiposSolicitudUseCase,
    private readonly tiposRemisionUseCase: TiposRemisionUseCase,
    private readonly poblacionesUseCase: PoblacionesUseCase,
    private readonly programasUseCase: ProgramasUseCase,
    private readonly departamentosUseCase: DepartamentosUseCase,
    private readonly tiposIdentificacionUseCase: TiposIdentificacionUseCase,
    private readonly solicitudesAsesoriaUseCase: SolicitudesAsesoriaUseCase,
  ) {}

  @Post('solicitudes-asesoria')
  @Header('Cache-Control', 'no-store')
  @ApiCrearSolicitudAsesoria()
  crearSolicitudAsesoria(@Body() datos: CrearSolicitudAsesoriaDto): Promise<{ id: number; correo_enviado: boolean; correo_desactivado?: boolean }> {
    return this.solicitudesAsesoriaUseCase.crear(datos);
  }

  @Get('solicitudes-asesoria/test/:id')
  @Header('Cache-Control', 'no-store')
  @ApiPruebaSolicitud()
  pruebaSolicitud(@Param() params: PruebaSolicitudIdDto) {
    return this.solicitudesAsesoriaUseCase.pruebaPublica(params.id);
  }

  @Post('solicitudes-asesoria/test-invitacion/consultar')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiConsultarInvitacionTest()
  consultarInvitacionTest(@Body() datos: TokenTestSolicitudDto) {
    return this.solicitudesAsesoriaUseCase.consultarInvitacionTest(datos.token);
  }

  @Post('solicitudes-asesoria/test-invitacion/responder')
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  @ApiResponderInvitacionTest()
  responderInvitacionTest(@Body() datos: ResponderTestInvitacionDto) {
    return this.solicitudesAsesoriaUseCase.responderInvitacionTest(datos.token, datos.respuestas);
  }

  @Get('tipos-solicitud-activos')
  @ApiListarTiposSolicitudActivos()
  async listarTiposSolicitudActivos(): Promise<TipoSolicitudRespuestaDto[]> {
    const tipos = await this.tiposSolicitudUseCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-remision-activos')
  @ApiListarTiposRemisionActivos()
  async listarTiposRemisionActivos(): Promise<TipoRemisionRespuestaDto[]> {
    const tipos = await this.tiposRemisionUseCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('poblaciones-activas')
  @ApiListarPoblacionesActivas()
  async listarPoblacionesActivas(): Promise<PoblacionRespuestaDto[]> {
    const poblaciones = await this.poblacionesUseCase.listarActivos();
    return poblaciones.map(({ id, categoria, descripcion, activo }) => ({ id, categoria, descripcion, activo }));
  }

  @Get('programas-activos')
  @ApiListarProgramasActivos()
  async listarProgramasActivos(): Promise<ProgramaRespuestaDto[]> {
    const programas = await this.programasUseCase.listarActivos();
    return programas.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('departamentos-activos')
  @ApiListarDepartamentosActivos()
  async listarDepartamentosActivos(): Promise<DepartamentoRespuestaDto[]> {
    const departamentos = await this.departamentosUseCase.listarActivos();
    return departamentos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  @Get('tipos-identificacion-activos')
  @ApiListarTiposIdentificacionActivos()
  async listarTiposIdentificacionActivos(): Promise<TipoIdentificacionRespuestaDto[]> {
    const tipos = await this.tiposIdentificacionUseCase.listarActivos();
    return tipos.map(({ id, abreviatura, descripcion, activo }) =>
      ({ id, abreviatura, descripcion, activo }),
    );
  }

}
