import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { CategoriaPoblacion } from '../domain/poblacion';
import { CargoEntity } from '../infrastructure/db/entities/cargo.entity';
import { DepartamentoEntity } from '../infrastructure/db/entities/departamento.entity';
import { EstadoSolicitudEntity } from '../infrastructure/db/entities/estado-solicitud.entity';
import { MotivoSolicitudEntity } from '../infrastructure/db/entities/motivo-solicitud.entity';
import { PeriodoEntity } from '../infrastructure/db/entities/periodo.entity';
import { PoblacionEntity } from '../infrastructure/db/entities/poblacion.entity';
import { PrioridadEntity } from '../infrastructure/db/entities/prioridad.entity';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { ProgramaEntity } from '../infrastructure/db/entities/programa.entity';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { SolicitudEstadoEntity } from '../infrastructure/db/entities/solicitud-estado.entity';
import { TipoIdentificacionEntity } from '../infrastructure/db/entities/tipo-identificacion.entity';
import { TipoRemisionEntity } from '../infrastructure/db/entities/tipo-remision.entity';
import { TipoSolicitudEntity } from '../infrastructure/db/entities/tipo-solicitud.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CorreoService } from '../infrastructure/mail/correo.service';
import { ActualizarSolicitudAsesoriaDto, CrearSolicitudAsesoriaDto } from '../routes/dto/solicitud-asesoria.dto';
import { GuardarExpedienteDto } from '../routes/dto/expediente.dto';
import { ExpedientesUseCase } from './expedientes.use-case';
import { consultarPruebaSolicitud, guardarRespuestasPrueba, guardarTestSolicitud, listarOpcionesTestSolicitud, RespuestaPrueba } from './prueba-solicitud';
import { consultarInvitacionTest, enviarInvitacionTest, responderInvitacionTest } from './invitacion-test';
import { consultarRespuestasPrueba, consultarResultadoPrueba, desactivarPruebaSolicitud, listarPruebasRealizadas } from './resultados-pruebas';

const PRUEBA_SOLICITUD_VOLUNTARIA_ID = 1;

export interface SolicitudAsesoriaVista extends Omit<SolicitudAsesoriaEntity, 'fecha'> {
  fecha: string;
  periodo: string;
  prioridad: string | null;
  motivo: string | null;
  estado: string | null;
  profesional: string | null;
  tipo_solicitud: string;
  tipo_remision: string | null;
  poblacion: string;
  poblacion_categoria: CategoriaPoblacion;
  programa: string | null;
  departamento: string | null;
  tipo_identificacion: string | null;
  pruebas: (string | null)[];
  pruebas_realizadas: { id: number; nombre: string | null; periodo: string; fecha: string; usuario: string | null; realizada: boolean; activo: boolean; correo_destinatario: string | null }[];
}

export interface HistorialEstadoSolicitud {
  id: number;
  fecha: string;
  estado: string | null;
  usuario: string;
}

function normalizar(valor: string): string {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();
}

@Injectable()
export class SolicitudesAsesoriaUseCase {
  private readonly logger = new Logger(SolicitudesAsesoriaUseCase.name);

  constructor(
    @InjectRepository(SolicitudAsesoriaEntity) private readonly solicitudes: Repository<SolicitudAsesoriaEntity>,
    private readonly correo: CorreoService,
    private readonly expedientes: ExpedientesUseCase,
  ) {}

  async pruebaPublica(pruebaId: number) {
    return consultarPruebaSolicitud(this.solicitudes.manager, pruebaId);
  }

  async crear(datos: CrearSolicitudAsesoriaDto): Promise<{ id: number; correo_enviado: boolean; correo_desactivado?: boolean }> {
    const resultado = await this.solicitudes.manager.transaction(async manager => {
      const periodo = await manager.findOne(PeriodoEntity, {
        where: { es_actual: true, activo: true },
        lock: { mode: 'pessimistic_read' },
      });
      if (!periodo) throw new DatosInvalidosError('No existe un período actual activo para recibir solicitudes');

      const tipo = await manager.findOneBy(TipoSolicitudEntity, { id: datos.tipo_solicitud_id, activo: true });
      if (!tipo) throw new DatosInvalidosError('El tipo de solicitud no existe o está inactivo');
      const poblacion = await manager.findOneBy(PoblacionEntity, { id: datos.poblacion_id, activo: true });
      if (!poblacion) throw new DatosInvalidosError('La población no existe o está inactiva');

      const esRemision = normalizar(tipo.descripcion) === 'REMISION';
      const esVoluntaria = normalizar(tipo.descripcion) === 'VOLUNTARIA';
      if (esRemision) {
        if (!datos.tipo_remision_id || !datos.remitente_nombre || !datos.remitente_cargo ||
            !datos.remitente_correo || !datos.remitente_telefono) {
          throw new DatosInvalidosError('Todos los datos de remisión son obligatorios');
        }
        await this.exigirActivo(manager, TipoRemisionEntity, datos.tipo_remision_id, 'El tipo de remisión');
      } else if (datos.tipo_remision_id || datos.remitente_nombre || datos.remitente_cargo ||
                 datos.remitente_correo || datos.remitente_telefono) {
        throw new DatosInvalidosError('Los datos de remisión solo se permiten en solicitudes por remisión');
      }
      const destinatario = esRemision ? datos.remitente_correo : datos.correo;
      if (!destinatario) throw new DatosInvalidosError('El correo electrónico para la confirmación es obligatorio');
      const nombreDestinatario = esRemision ? datos.remitente_nombre : datos.nombre_completo;
      if (!nombreDestinatario) throw new DatosInvalidosError('El nombre del destinatario es obligatorio');

      if (poblacion.categoria === 'PROGRAMA') {
        if (!datos.programa_id || datos.departamento_id) throw new DatosInvalidosError('Seleccione un programa para la población');
        await this.exigirActivo(manager, ProgramaEntity, datos.programa_id, 'El programa');
      } else if (poblacion.categoria === 'DEPARTAMENTO') {
        if (!datos.departamento_id || datos.programa_id) throw new DatosInvalidosError('Seleccione un departamento para la población');
        await this.exigirActivo(manager, DepartamentoEntity, datos.departamento_id, 'El departamento');
      } else {
        throw new DatosInvalidosError('La población tiene una categoría no válida');
      }

      if (datos.tipo_identificacion_id) {
        await this.exigirActivo(manager, TipoIdentificacionEntity, datos.tipo_identificacion_id, 'El tipo de identificación');
      }
      this.validarDatosPersonales(esVoluntaria, datos);
      if (esVoluntaria && datos.acepta_consentimiento !== true) {
        throw new DatosInvalidosError('Debe aceptar el acuerdo de consentimiento');
      }
      if (esVoluntaria && !datos.prueba_respuestas?.length) {
        throw new DatosInvalidosError('Debe completar la prueba para enviar la solicitud voluntaria.');
      }
      if (!esVoluntaria && datos.prueba_respuestas !== undefined) {
        throw new DatosInvalidosError('La prueba solo se permite para solicitudes voluntarias.');
      }

      const { prueba_respuestas, ...datosSolicitud } = datos;
      const solicitud = manager.create(SolicitudAsesoriaEntity, {
        ...datosSolicitud,
        periodo_id: periodo.id,
        prioridad_id: null,
        profesional_id: null,
        acepta_consentimiento: datos.acepta_consentimiento === true,
        activo: true,
      });
      const guardada = await manager.save(solicitud);
      if (esVoluntaria && prueba_respuestas) {
        await guardarRespuestasPrueba(manager, PRUEBA_SOLICITUD_VOLUNTARIA_ID, guardada.id, periodo.id, prueba_respuestas);
      }
      const variables = esVoluntaria || esRemision
        ? await this.variablesCorreoSolicitud(manager, guardada.id)
        : {};
      return {
        id: guardada.id,
        destinatario,
        esVoluntaria,
        variables,
        plantilla: {
          id: guardada.id,
          tipo: tipo.descripcion,
          poblacion: poblacion.descripcion,
          nombre: nombreDestinatario,
          esRemision,
        },
      };
    });
    try {
      const enviado = await this.correo.enviarConfirmacionSolicitud(resultado.destinatario, resultado.plantilla, resultado.esVoluntaria, resultado.variables);
      return { id: resultado.id, correo_enviado: enviado, ...(!enviado ? { correo_desactivado: true } : {}) };
    } catch (error) {
      const codigo = error !== null && typeof error === 'object' && 'code' in error
        && typeof error.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code)
        ? ` (${error.code})` : '';
      this.logger.error(`No se pudo enviar el correo de confirmación de la solicitud #${resultado.id}${codigo}`);
      return { id: resultado.id, correo_enviado: false };
    }
  }

  private async variablesCorreoSolicitud(manager: EntityManager, id: number): Promise<Record<string, string>> {
    const [solicitud]: Record<string, string>[] = await manager.query(`
      SELECT s.id::text AS id, tipo.descripcion AS tipo_solicitud,
        COALESCE(remision.descripcion, '') AS tipo_remision, COALESCE(s.tipo_remision_id::text, '') AS tipo_remision_id,
        COALESCE(s.remitente_nombre, '') AS remitente_nombre, COALESCE(s.remitente_cargo, '') AS remitente_cargo,
        COALESCE(s.remitente_correo, '') AS remitente_correo, COALESCE(s.remitente_telefono, '') AS remitente_telefono,
        poblacion.descripcion AS poblacion,
        COALESCE(programa.descripcion, '') AS programa, COALESCE(departamento.descripcion, '') AS departamento,
        s.nombre_completo, COALESCE(identificacion.descripcion, '') AS tipo_identificacion,
        COALESCE(s.numero_identificacion, '') AS numero_identificacion,
        COALESCE(s.correo, '') AS correo, COALESCE(s.telefono, '') AS telefono, s.observaciones
      FROM solicitudes_asesorias s
      JOIN m_tipos_solicitud tipo ON tipo.id = s.tipo_solicitud_id
      JOIN m_poblaciones poblacion ON poblacion.id = s.poblacion_id
      LEFT JOIN m_tipos_remision remision ON remision.id = s.tipo_remision_id
      LEFT JOIN m_programas programa ON programa.id = s.programa_id
      LEFT JOIN m_departamentos departamento ON departamento.id = s.departamento_id
      LEFT JOIN m_tipos_identificacion identificacion ON identificacion.id = s.tipo_identificacion_id
      WHERE s.id = $1
    `, [id]);
    if (!solicitud) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada para el correo.');
    return solicitud;
  }

  async listar(): Promise<SolicitudAsesoriaVista[]> {
    return this.consultar();
  }

  async pruebasRealizadas(id: number) {
    return listarPruebasRealizadas(this.solicitudes.manager, id);
  }

  async opcionesTest(id: number) {
    return listarOpcionesTestSolicitud(this.solicitudes.manager, id);
  }

  async pruebaParaSolicitud(id: number, pruebaId: number) {
    await listarOpcionesTestSolicitud(this.solicitudes.manager, id);
    return this.pruebaPublica(pruebaId);
  }

  async guardarTest(id: number, pruebaId: number, respuestas: RespuestaPrueba[], usuarioId: number) {
    const respuestaId = await this.solicitudes.manager.transaction(manager =>
      guardarTestSolicitud(manager, id, pruebaId, respuestas, usuarioId));
    return { id: respuestaId };
  }

  enviarTest(id: number, pruebaId: number, usuarioId: number, correo: string, origen: string | undefined) {
    return this.solicitudes.manager.transaction(manager =>
      enviarInvitacionTest(manager, this.correo, id, pruebaId, usuarioId, correo, origen));
  }

  consultarInvitacionTest(token: string) {
    return consultarInvitacionTest(this.solicitudes.manager, token);
  }

  responderInvitacionTest(token: string, respuestas: RespuestaPrueba[]) {
    return this.solicitudes.manager.transaction(manager => responderInvitacionTest(manager, token, respuestas));
  }

  async resultadoPrueba(id: number, respuestaId: number) {
    return this.solicitudes.manager.transaction('REPEATABLE READ', manager =>
      consultarResultadoPrueba(manager, id, respuestaId));
  }

  async respuestasPrueba(id: number, respuestaId: number) {
    return this.solicitudes.manager.transaction('REPEATABLE READ', manager =>
      consultarRespuestasPrueba(manager, id, respuestaId));
  }

  async eliminarPrueba(id: number, respuestaId: number): Promise<void> {
    await this.solicitudes.manager.transaction(manager => desactivarPruebaSolicitud(manager, id, respuestaId));
  }

  async listarProfesional(usuarioId: number): Promise<SolicitudAsesoriaVista[]> {
    return this.consultar(undefined, usuarioId);
  }

  async listarPorExpediente(expedienteId: number): Promise<SolicitudAsesoriaVista[]> {
    const registros: { existe: boolean }[] = await this.solicitudes.manager.query(
      'SELECT EXISTS (SELECT 1 FROM expedientes WHERE id = $1) AS existe', [expedienteId],
    );
    if (!registros[0].existe) throw new RecursoNoEncontradoError('El expediente no existe');
    return this.consultar(undefined, undefined, expedienteId);
  }

  async buscar(id: number): Promise<SolicitudAsesoriaVista> {
    const [solicitud] = await this.consultar(id);
    if (!solicitud) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
    return solicitud;
  }

  async buscarExpedientes(id: number, numero: string) {
    if (!await this.solicitudes.existsBy({ id })) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
    return this.solicitudes.manager.query(`
      SELECT e.id, e.numero_identificacion, e.nombre_completo, tipo.abreviatura AS tipo_identificacion
      FROM expedientes e JOIN m_tipos_identificacion tipo ON tipo.id = e.tipo_identificacion_id
      WHERE position(upper($1) in upper(e.numero_identificacion)) > 0
      ORDER BY e.numero_identificacion, tipo.descripcion, e.id LIMIT 50
    `, [numero]);
  }

  async expedienteAsignado(id: number) {
    const registros: { id: number | null; numero_identificacion: string | null; nombre_completo: string | null; tipo_identificacion: string | null }[] =
      await this.solicitudes.manager.query(`
        SELECT e.id, e.numero_identificacion, e.nombre_completo, tipo.abreviatura AS tipo_identificacion
        FROM solicitudes_asesorias solicitud
        LEFT JOIN expedientes e ON e.id = solicitud.expediente_id
        LEFT JOIN m_tipos_identificacion tipo ON tipo.id = e.tipo_identificacion_id
        WHERE solicitud.id = $1
      `, [id]);
    if (!registros.length) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
    return { expediente: registros[0].id === null ? null : registros[0] };
  }

  private async bloquearSolicitud(manager: EntityManager, id: number, anterior: number | null) {
    const solicitud = await manager.findOne(SolicitudAsesoriaEntity, {
      where: { id }, lock: { mode: 'pessimistic_write' },
    });
    if (!solicitud) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
    if (solicitud.expediente_id !== anterior) {
      throw new ConflictException('El expediente asignado cambió. Actualice la solicitud antes de continuar.');
    }
    return solicitud;
  }

  async asignarExpediente(id: number, expedienteId: number, anterior: number | null): Promise<void> {
    await this.solicitudes.manager.transaction(async manager => {
      await this.bloquearSolicitud(manager, id, anterior);
      const registros: { id: number }[] = await manager.query('SELECT id FROM expedientes WHERE id = $1 FOR KEY SHARE', [expedienteId]);
      if (!registros.length) throw new RecursoNoEncontradoError('El expediente no existe');
      await manager.update(SolicitudAsesoriaEntity, id, { expediente_id: expedienteId });
    });
  }

  async crearYAsignarExpediente(id: number, anterior: number | null, datos: GuardarExpedienteDto, usuarioId: number) {
    return this.solicitudes.manager.transaction(async manager => {
      await this.bloquearSolicitud(manager, id, anterior);
      const expediente = await this.expedientes.crearEnTransaccion(manager, datos, usuarioId);
      await manager.update(SolicitudAsesoriaEntity, id, { expediente_id: expediente.id });
      return expediente;
    });
  }

  async historialEstados(id: number): Promise<HistorialEstadoSolicitud[]> {
    if (!await this.solicitudes.existsBy({ id })) {
      throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
    }
    return this.solicitudes.manager.createQueryBuilder(SolicitudEstadoEntity, 'historial')
      .leftJoin(EstadoSolicitudEntity, 'estado', 'estado.id = historial.estado_id')
      .innerJoin(UsuarioEntity, 'usuario', 'usuario.id = historial.usuario_id')
      .select('historial.id', 'id')
      .addSelect(`to_char(historial.fecha, 'YYYY-MM-DD HH24:MI')`, 'fecha')
      .addSelect('estado.descripcion', 'estado')
      .addSelect('usuario.usuario', 'usuario')
      .where('historial.solicitud_id = :id', { id })
      .orderBy('historial.fecha', 'ASC')
      .addOrderBy('historial.id', 'ASC')
      .getRawMany<HistorialEstadoSolicitud>();
  }

  async actualizar(id: number, datos: ActualizarSolicitudAsesoriaDto, usuarioId: number): Promise<SolicitudAsesoriaVista> {
    await this.solicitudes.manager.transaction(async manager => {
      const solicitud = await manager.findOne(SolicitudAsesoriaEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud) throw new RecursoNoEncontradoError('Solicitud de asesoría no encontrada');
      if (!await manager.findOneBy(PeriodoEntity, { id: datos.periodo_id })) {
        throw new DatosInvalidosError('El período seleccionado no existe');
      }
      if (datos.prioridad_id && !await manager.findOneBy(PrioridadEntity, { id: datos.prioridad_id })) {
        throw new DatosInvalidosError('La prioridad seleccionada no existe');
      }
      if (datos.motivo_id && !await manager.findOneBy(MotivoSolicitudEntity, { id: datos.motivo_id })) {
        throw new DatosInvalidosError('El motivo seleccionado no existe');
      }
      if (datos.estado_id && datos.estado_id !== solicitud.estado_id) {
        await this.exigirActivo(manager, EstadoSolicitudEntity, datos.estado_id, 'El estado de solicitud');
      }
      if (datos.profesional_id && !await manager.findOneBy(ProfesionalEntity, { id: datos.profesional_id })) {
        throw new DatosInvalidosError('El profesional seleccionado no existe');
      }
      if (datos.tipo_identificacion_id && !await manager.findOneBy(TipoIdentificacionEntity, { id: datos.tipo_identificacion_id })) {
        throw new DatosInvalidosError('El tipo de identificación seleccionado no existe');
      }
      const poblacionId = datos.poblacion_id ?? solicitud.poblacion_id;
      const programaId = datos.programa_id === undefined ? solicitud.programa_id : datos.programa_id;
      const departamentoId = datos.departamento_id === undefined ? solicitud.departamento_id : datos.departamento_id;
      if (datos.poblacion_id !== undefined || datos.programa_id !== undefined || datos.departamento_id !== undefined) {
        const poblacion = await manager.findOneBy(PoblacionEntity, { id: poblacionId });
        if (!poblacion || (poblacionId !== solicitud.poblacion_id && !poblacion.activo)) {
          throw new DatosInvalidosError('La población seleccionada no existe o está inactiva');
        }
        if (poblacion.categoria === 'PROGRAMA') {
          if (!programaId || departamentoId) throw new DatosInvalidosError('Seleccione un programa para la población');
          if (programaId !== solicitud.programa_id) await this.exigirActivo(manager, ProgramaEntity, programaId, 'El programa');
        } else if (poblacion.categoria === 'DEPARTAMENTO') {
          if (!departamentoId || programaId) throw new DatosInvalidosError('Seleccione un departamento para la población');
          if (departamentoId !== solicitud.departamento_id) await this.exigirActivo(manager, DepartamentoEntity, departamentoId, 'El departamento');
        } else {
          throw new DatosInvalidosError('La población tiene una categoría no válida');
        }
      }
      const tipo = await manager.findOneByOrFail(TipoSolicitudEntity, { id: solicitud.tipo_solicitud_id });
      this.validarDatosPersonales(normalizar(tipo.descripcion) === 'VOLUNTARIA', datos);
      const estadoId = datos.estado_id === undefined ? solicitud.estado_id : datos.estado_id;
      await manager.save(SolicitudAsesoriaEntity, {
        ...solicitud,
        ...datos,
        remitente_nombre: solicitud.remitente_nombre?.trim().toUpperCase() ?? null,
        remitente_cargo: solicitud.remitente_cargo?.trim().toUpperCase() ?? null,
        remitente_correo: solicitud.remitente_correo?.trim().toUpperCase() ?? null,
        remitente_telefono: solicitud.remitente_telefono?.trim().toUpperCase() ?? null,
        prioridad_id: datos.prioridad_id ?? null,
        motivo_id: datos.motivo_id === undefined ? solicitud.motivo_id : datos.motivo_id,
        motivo_descripcion: datos.motivo_descripcion === undefined ? solicitud.motivo_descripcion : datos.motivo_descripcion,
        estado_id: estadoId,
        profesional_id: datos.profesional_id ?? null,
        poblacion_id: poblacionId,
        programa_id: programaId,
        departamento_id: departamentoId,
        tipo_identificacion_id: datos.tipo_identificacion_id ?? null,
        numero_identificacion: datos.numero_identificacion ?? null,
        correo: datos.correo ?? null,
        telefono: datos.telefono ?? null,
      });
      if (estadoId !== solicitud.estado_id) {
        await manager.insert(SolicitudEstadoEntity, { solicitud_id: solicitud.id, estado_id: estadoId, usuario_id: usuarioId });
      }
    });
    return this.buscar(id);
  }

  async opciones() {
    const manager = this.solicitudes.manager;
    const [periodos, prioridades, motivos, estados, tiposIdentificacion, profesionales, poblaciones, programas, departamentos] = await Promise.all([
      manager.find(PeriodoEntity, { select: { id: true, descripcion: true, activo: true, es_actual: true }, order: { id: 'DESC' } }),
      manager.find(PrioridadEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.find(MotivoSolicitudEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.find(EstadoSolicitudEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.find(TipoIdentificacionEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.createQueryBuilder(ProfesionalEntity, 'profesional')
        .innerJoin(UsuarioEntity, 'usuario', 'usuario.id = profesional.usuario_id')
        .innerJoin(CargoEntity, 'cargo', 'cargo.id = profesional.cargo_id')
        .select('profesional.id', 'id')
        .addSelect('usuario.nombre', 'descripcion')
        .addSelect('cargo.descripcion', 'cargo')
        .addSelect('profesional.activo', 'activo')
        .orderBy('usuario.nombre', 'ASC')
        .addOrderBy('profesional.id', 'ASC')
        .getRawMany<{ id: number; descripcion: string; cargo: string; activo: boolean }>(),
      manager.find(PoblacionEntity, { select: { id: true, descripcion: true, categoria: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.find(ProgramaEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      manager.find(DepartamentoEntity, { select: { id: true, descripcion: true, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
    ]);
    return { periodos: periodos.map(({ es_actual, ...periodo }) => ({ ...periodo, is_actual: es_actual })), prioridades, motivos, estados, tipos_identificacion: tiposIdentificacion, profesionales, poblaciones, programas, departamentos };
  }

  private async consultar(id?: number, usuarioProfesionalId?: number, expedienteId?: number): Promise<SolicitudAsesoriaVista[]> {
    const query = this.solicitudes.createQueryBuilder('solicitud')
      .innerJoin(PeriodoEntity, 'periodo', 'periodo.id = solicitud.periodo_id')
      .innerJoin(TipoSolicitudEntity, 'tipo', 'tipo.id = solicitud.tipo_solicitud_id')
      .innerJoin(PoblacionEntity, 'poblacion', 'poblacion.id = solicitud.poblacion_id')
      .leftJoin(PrioridadEntity, 'prioridad', 'prioridad.id = solicitud.prioridad_id')
      .leftJoin(MotivoSolicitudEntity, 'motivo', 'motivo.id = solicitud.motivo_id')
      .leftJoin(EstadoSolicitudEntity, 'estado', 'estado.id = solicitud.estado_id')
      .leftJoin(ProfesionalEntity, 'profesional', 'profesional.id = solicitud.profesional_id')
      .leftJoin(UsuarioEntity, 'usuario', 'usuario.id = profesional.usuario_id')
      .leftJoin(TipoRemisionEntity, 'remision', 'remision.id = solicitud.tipo_remision_id')
      .leftJoin(ProgramaEntity, 'programa', 'programa.id = solicitud.programa_id')
      .leftJoin(DepartamentoEntity, 'departamento', 'departamento.id = solicitud.departamento_id')
      .leftJoin(TipoIdentificacionEntity, 'identificacion', 'identificacion.id = solicitud.tipo_identificacion_id')
      .leftJoin(`(
        SELECT respuesta.solicitud_id, array_agg(prueba.nombre ORDER BY prueba.nombre, prueba.id) AS nombres
        FROM (
          SELECT DISTINCT enlace.solicitud_id, registro.prueba_id
          FROM solicitudes_psi_respuestas_pruebas enlace
          INNER JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
          WHERE registro.activo = TRUE
        ) respuesta
        INNER JOIN psi_pruebas prueba ON prueba.id = respuesta.prueba_id AND prueba.activo = TRUE
        GROUP BY respuesta.solicitud_id
      )`, 'tests', 'tests.solicitud_id = solicitud.id')
      .leftJoin(`(
        SELECT enlace.solicitud_id, json_agg(
          json_build_object('id', registro.id, 'activo', registro.activo, 'nombre', prueba.nombre, 'periodo', periodo.descripcion, 'usuario', creador.usuario,
            'correo_destinatario', invitacion.correo_destinatario,
            'realizada', EXISTS (SELECT 1 FROM psi_respuestas_pruebas_preguntas detalle WHERE detalle.respuesta_prueba_id = registro.id),
            'fecha', to_char(registro.fecha, 'YYYY-MM-DD HH24:MI'))
          ORDER BY registro.fecha DESC, registro.id DESC
        ) AS realizadas
        FROM solicitudes_psi_respuestas_pruebas enlace
        INNER JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
        INNER JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
        INNER JOIN m_periodos periodo ON periodo.id = registro.periodo_id
        LEFT JOIN usuarios creador ON creador.id = registro.usuario_id
        LEFT JOIN psi_invitaciones_pruebas invitacion ON invitacion.solicitud_respuesta_id = enlace.id
        WHERE registro.activo = TRUE AND prueba.activo = TRUE
        GROUP BY enlace.solicitud_id
      )`, 'tests_realizados', 'tests_realizados.solicitud_id = solicitud.id')
      .addSelect(`to_char(solicitud.fecha, 'YYYY-MM-DD"T"HH24:MI:SS.MS')`, 'fecha_local')
      .addSelect('periodo.descripcion', 'periodo_nombre')
      .addSelect('prioridad.descripcion', 'prioridad_nombre')
      .addSelect('motivo.descripcion', 'motivo_nombre')
      .addSelect('estado.descripcion', 'estado_nombre')
      .addSelect('usuario.nombre', 'profesional_nombre')
      .addSelect('tipo.descripcion', 'tipo_nombre')
      .addSelect('remision.descripcion', 'remision_nombre')
      .addSelect('poblacion.descripcion', 'poblacion_nombre')
      .addSelect('poblacion.categoria', 'poblacion_categoria')
      .addSelect('programa.descripcion', 'programa_nombre')
      .addSelect('departamento.descripcion', 'departamento_nombre')
      .addSelect('identificacion.descripcion', 'identificacion_nombre')
      .addSelect('COALESCE(tests.nombres, ARRAY[]::varchar[])', 'pruebas_nombres')
      .addSelect("COALESCE(tests_realizados.realizadas, '[]'::json)", 'pruebas_realizadas')
      .orderBy('solicitud.fecha', 'DESC')
      .addOrderBy('solicitud.id', 'DESC');
    if (id !== undefined) query.where('solicitud.id = :id', { id });
    if (expedienteId !== undefined) query.andWhere('solicitud.expediente_id = :expedienteId', { expedienteId });
    if (usuarioProfesionalId !== undefined) {
      query.andWhere('profesional.usuario_id = :usuarioProfesionalId', { usuarioProfesionalId })
        .andWhere('profesional.activo = :profesionalActivo', { profesionalActivo: true })
        .andWhere('solicitud.activo = :solicitudActiva', { solicitudActiva: true });
    }
    const { entities, raw } = await query.getRawAndEntities<{
      fecha_local: string;
      periodo_nombre: string;
      prioridad_nombre: string | null;
      motivo_nombre: string | null;
      estado_nombre: string | null;
      profesional_nombre: string | null;
      tipo_nombre: string;
      remision_nombre: string | null;
      poblacion_nombre: string;
      poblacion_categoria: CategoriaPoblacion;
      programa_nombre: string | null;
      departamento_nombre: string | null;
      identificacion_nombre: string | null;
      pruebas_nombres: (string | null)[];
      pruebas_realizadas: SolicitudAsesoriaVista['pruebas_realizadas'];
    }>();
    return entities.map((solicitud, index) => ({
      ...solicitud,
      fecha: raw[index].fecha_local,
      periodo: raw[index].periodo_nombre,
      prioridad: raw[index].prioridad_nombre,
      motivo: raw[index].motivo_nombre,
      estado: raw[index].estado_nombre,
      profesional: raw[index].profesional_nombre,
      tipo_solicitud: raw[index].tipo_nombre,
      tipo_remision: raw[index].remision_nombre,
      poblacion: raw[index].poblacion_nombre,
      poblacion_categoria: raw[index].poblacion_categoria,
      programa: raw[index].programa_nombre,
      departamento: raw[index].departamento_nombre,
      tipo_identificacion: raw[index].identificacion_nombre,
      pruebas: raw[index].pruebas_nombres,
      pruebas_realizadas: raw[index].pruebas_realizadas,
    }));
  }

  private validarDatosPersonales(
    obligatorios: boolean,
    datos: Pick<CrearSolicitudAsesoriaDto, 'tipo_identificacion_id' | 'numero_identificacion' | 'correo' | 'telefono'>,
  ): void {
    if (obligatorios && (!datos.tipo_identificacion_id || !datos.numero_identificacion || !datos.correo || !datos.telefono)) {
      throw new DatosInvalidosError('La identificación, el teléfono y el correo son obligatorios para solicitudes voluntarias');
    }
  }

  private async exigirActivo<T extends { id: number; activo: boolean }>(
    manager: EntityManager,
    entity: new () => T,
    id: number,
    nombre: string,
  ): Promise<void> {
    const registro = await manager.createQueryBuilder(entity, 'catalogo')
      .select('catalogo.id')
      .where('catalogo.id = :id AND catalogo.activo = :activo', { id, activo: true })
      .getOne();
    if (!registro) throw new DatosInvalidosError(nombre + ' no existe o está inactivo');
  }
}
