import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { EstadoCitaEntity, ResultadoGestionEntity, TipoContactoEntity, TipoGestionEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { PeriodoEntity } from '../infrastructure/db/entities/periodo.entity';
import { PrioridadEntity } from '../infrastructure/db/entities/prioridad.entity';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { ActualizarCitaDto, DatosCitaDto, DisponibilidadCitaDto, GestionarCitaDto, HorarioCitaDto } from '../routes/dto/solicitud-cita.dto';
import { CatalogosGestionUseCase } from './catalogos-gestion.use-case';
import { NotificacionCitaService } from './notificacion-cita.service';

type CruceCita = { fecha_inicio: string; fecha_fin: string };
type CruceProfesional = CruceCita & { solicitud_id: number | null; expediente_id: number | null; origen: 'solicitud' | 'expediente'; estado: string };

@Injectable()
export class SolicitudesCitasUseCase {
  constructor(private readonly dataSource: DataSource, private readonly catalogos: CatalogosGestionUseCase, private readonly notificacion: NotificacionCitaService) {}

  private validarHorario(inicio: string, fin: string): void {
    if (fin <= inicio) throw new BadRequestException('La fecha final debe ser posterior a la fecha inicial.');
  }

  async opcionesAgenda() {
    const [periodos, profesionales] = await Promise.all([
      this.dataSource.getRepository(PeriodoEntity).find({
        select: { id: true, descripcion: true, activo: true, es_actual: true },
        order: { id: 'DESC' },
      }),
      this.dataSource.query(`
        SELECT profesional.id, cargo.descripcion || ' - ' || usuario.nombre AS descripcion, profesional.activo
        FROM profesionales profesional
        JOIN usuarios usuario ON usuario.id = profesional.usuario_id
        JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
        ORDER BY usuario.nombre, profesional.id
      `),
    ]);
    return { periodos, profesionales };
  }

  private listarCitas(periodoId: number | null, profesionalId: number | null, usuarioId: number | null) {
    return this.dataSource.query(`
      SELECT cita.id, solicitud.id AS solicitud_id, solicitud.nombre_completo AS solicitante,
        identificacion.descripcion AS tipo_identificacion, solicitud.numero_identificacion,
        periodo.descripcion AS periodo, prioridad.descripcion AS prioridad, estado.descripcion AS estado,
        creador.usuario AS usuario,
        to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
        cita.reprogramada, cita.observaciones
      FROM citas cita
      JOIN profesionales profesional ON profesional.id = cita.profesional_id
      JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
      JOIN solicitudes_asesorias solicitud ON solicitud.id = gestion.solicitud_id
      LEFT JOIN m_tipos_identificacion identificacion ON identificacion.id = solicitud.tipo_identificacion_id
      JOIN m_periodos periodo ON periodo.id = cita.periodo_id
      JOIN m_prioridades prioridad ON prioridad.id = cita.prioridad_id
      JOIN m_estados_cita estado ON estado.id = cita.estado_id
      JOIN usuarios creador ON creador.id = cita.usuario_id
      WHERE cita.activo = TRUE AND solicitud.activo = TRUE
        AND ($1::integer IS NULL OR cita.periodo_id = $1)
        AND ($2::integer IS NULL OR cita.profesional_id = $2)
        AND ($3::integer IS NULL OR (profesional.usuario_id = $3 AND profesional.activo = TRUE))
      ORDER BY cita.fecha_inicio DESC, cita.id DESC
    `, [periodoId, profesionalId, usuarioId]);
  }

  listarAgenda(periodoId: number, profesionalId: number) {
    return this.listarCitas(periodoId, profesionalId, null);
  }

  listarProfesional(usuarioId: number) {
    return this.listarCitas(null, null, usuarioId);
  }

  private async validarDatos(manager: EntityManager, datos: DatosCitaDto, actual?: { prioridad_id: number; profesional_id: number; estado_id: number }): Promise<void> {
    this.validarHorario(datos.fecha_inicio, datos.fecha_fin);
    const [prioridad, profesional, estado] = await Promise.all([
      manager.existsBy(PrioridadEntity, { id: datos.prioridad_id, activo: true }),
      manager.existsBy(ProfesionalEntity, { id: datos.profesional_id, activo: true }),
      manager.existsBy(EstadoCitaEntity, { id: datos.id_estado, activo: true }),
    ]);
    if (!prioridad && datos.prioridad_id !== actual?.prioridad_id) throw new BadRequestException('La prioridad no existe o está inactiva.');
    if (!profesional && datos.profesional_id !== actual?.profesional_id) throw new BadRequestException('El profesional no existe o está inactivo.');
    if (!estado && datos.id_estado !== actual?.estado_id) throw new BadRequestException('El estado de cita no existe o está inactivo.');
  }

  async opciones() {
    const [prioridades, estados, profesionales] = await Promise.all([
      this.dataSource.getRepository(PrioridadEntity).find({ select: { id: true, descripcion: true }, where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      this.dataSource.getRepository(EstadoCitaEntity).find({ select: { id: true, descripcion: true }, where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      this.dataSource.getRepository(ProfesionalEntity).createQueryBuilder('profesional')
        .innerJoin('profesional.usuario', 'usuario')
        .innerJoin('profesional.cargo', 'cargo')
        .select('profesional.id', 'id')
        .addSelect('usuario.nombre', 'nombre')
        .addSelect('cargo.descripcion', 'cargo')
        .where('profesional.activo = :activo', { activo: true })
        .orderBy('usuario.nombre', 'ASC')
        .addOrderBy('profesional.id', 'ASC')
        .getRawMany<{ id: number; nombre: string; cargo: string }>(),
    ]);
    return { prioridades, estados, profesionales: profesionales.map(item => ({ id: item.id, descripcion: `${item.cargo} - ${item.nombre}` })) };
  }

  async disponibilidad(datos: DisponibilidadCitaDto, origen: 'solicitud' | 'expediente' = 'solicitud'): Promise<{ disponible: boolean; cruces: CruceProfesional[] }> {
    this.validarHorario(datos.fecha_inicio, datos.fecha_fin);
    if (!await this.dataSource.getRepository(ProfesionalEntity).existsBy({ id: datos.profesional_id, activo: true })) {
      throw new BadRequestException('El profesional no existe o está inactivo.');
    }
    const cruces: CruceProfesional[] = await this.dataSource.query(`
      SELECT * FROM (
        SELECT gestion.solicitud_id, NULL::integer AS expediente_id, 'solicitud' AS origen, estado.descripcion AS estado,
          to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
          to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
        FROM citas cita
        JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
        JOIN m_estados_cita estado ON estado.id = cita.estado_id
        WHERE cita.activo = TRUE AND cita.profesional_id = $1
          AND cita.fecha_inicio < $3::timestamp AND cita.fecha_fin > $2::timestamp
        UNION ALL
        SELECT NULL::integer AS solicitud_id, vinculo.expediente_id, 'expediente' AS origen, estado.descripcion AS estado,
          to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
          to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
        FROM citas cita JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
        JOIN m_estados_cita estado ON estado.id = cita.estado_id
        WHERE cita.activo = TRUE AND cita.profesional_id = $1
          AND cita.fecha_inicio < $3::timestamp AND cita.fecha_fin > $2::timestamp
      ) cruces ORDER BY fecha_inicio, origen, solicitud_id, expediente_id
    `, [datos.profesional_id, datos.fecha_inicio, datos.fecha_fin]);
    return {
      disponible: cruces.length === 0,
      cruces: cruces.map(cruce => cruce.origen === origen ? cruce : {
        ...cruce, solicitud_id: null, expediente_id: null, estado: 'Ocupado',
      }),
    };
  }

  private async buscarCruces(manager: EntityManager, solicitudId: number, datos: HorarioCitaDto, citaId: number | null = null): Promise<CruceCita[]> {
    return manager.query(`
      SELECT to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
      FROM citas cita
      JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
      WHERE gestion.solicitud_id = $1 AND cita.activo = TRUE
        AND cita.fecha_inicio < $3::timestamp AND cita.fecha_fin > $2::timestamp
        AND ($4::integer IS NULL OR cita.id <> $4)
      ORDER BY cita.fecha_inicio, cita.id
    `, [solicitudId, datos.fecha_inicio, datos.fecha_fin, citaId]);
  }

  async disponibilidadSolicitud(solicitudId: number, datos: HorarioCitaDto): Promise<{ disponible: boolean; cruces: CruceCita[] }> {
    this.validarHorario(datos.fecha_inicio, datos.fecha_fin);
    if (!await this.dataSource.getRepository(SolicitudAsesoriaEntity).existsBy({ id: solicitudId })) {
      throw new NotFoundException('La solicitud no existe.');
    }
    const cruces = await this.buscarCruces(this.dataSource.manager, solicitudId, datos);
    return { disponible: cruces.length === 0, cruces };
  }

  private async validarDisponibilidadSolicitud(manager: EntityManager, solicitudId: number, datos: HorarioCitaDto, citaId: number | null = null): Promise<void> {
    const solicitudes: { id: number }[] = await manager.query(
      'SELECT id FROM solicitudes_asesorias WHERE id = $1 FOR NO KEY UPDATE', [solicitudId],
    );
    if (!solicitudes.length) throw new NotFoundException('La solicitud no existe.');
    const cruces = await this.buscarCruces(manager, solicitudId, datos, citaId);
    if (cruces.length) {
      const horarios = cruces.map(cruce =>
        `Inicio: ${cruce.fecha_inicio.replace('T', ' ')}; fin: ${cruce.fecha_fin.replace('T', ' ')}`,
      ).join(' | ');
      throw new BadRequestException(`Ya se tiene una cita agendada para esta solicitud en ese horario. ${horarios}`);
    }
  }

  async buscar(id: number) {
    const filas: object[] = await this.dataSource.query(`
      SELECT cita.id, to_char(cita.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, cita.periodo_id, cita.prioridad_id, cita.gestion_id,
        to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
        cita.profesional_id, cita.estado_id AS id_estado, cita.reprogramada, cita.observaciones, cita.activo, cita.usuario_id AS id_usuario
      FROM citas cita JOIN solicitudes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id WHERE cita.id = $1
    `, [id]);
    if (!filas.length) throw new NotFoundException('La cita no existe.');
    return filas[0];
  }

  async crear(manager: EntityManager, solicitudId: number, gestionId: number, periodoId: number, datos: DatosCitaDto, usuarioId: number): Promise<number> {
    await this.validarDatos(manager, datos);
    await this.validarDisponibilidadSolicitud(manager, solicitudId, datos);
    const filas: { id: number }[] = await manager.query(`
      INSERT INTO citas (periodo_id, prioridad_id, gestion_id, fecha_inicio, fecha_fin, profesional_id, estado_id, observaciones, usuario_id)
      VALUES ($1, $2, $3, $4::timestamp, $5::timestamp, $6, $7, $8, $9) RETURNING id
    `, [periodoId, datos.prioridad_id, gestionId, datos.fecha_inicio, datos.fecha_fin, datos.profesional_id, datos.id_estado, datos.observaciones, usuarioId]);
    const id = filas[0].id;
    await manager.query(`
      INSERT INTO citas_estados (cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
      VALUES ($1, $2, $3, $4::timestamp, $5::timestamp)
    `, [id, datos.id_estado, usuarioId, datos.fecha_inicio, datos.fecha_fin]);
    await manager.query('UPDATE gestiones SET cita_id = $1 WHERE id = $2', [id, gestionId]);
    return id;
  }

  async actualizar(id: number, datos: ActualizarCitaDto, usuarioId: number) {
    const resultado = await this.dataSource.transaction(manager => this.actualizarEnTransaccion(manager, id, datos, usuarioId));
    return { correo_cita: resultado.notificacion ? await this.notificacion.enviar(resultado.notificacion) : null };
  }

  private async actualizarEnTransaccion(manager: EntityManager, id: number, datos: ActualizarCitaDto, usuarioId: number, profesionalUsuarioId: number | null = null, gestion = false) {
      const filas: { solicitud_id: number; prioridad_id: number; profesional_id: number; estado_id: number; fecha_inicio: string; fecha_fin: string; activo: boolean; reprogramada: boolean; observaciones: string }[] = await manager.query(`
        SELECT gestion.solicitud_id, cita.prioridad_id, cita.profesional_id, cita.estado_id,
          to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
          to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin, cita.activo, cita.reprogramada, cita.observaciones
        FROM citas cita
        JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
        JOIN solicitudes_asesorias solicitud ON solicitud.id = gestion.solicitud_id
        JOIN profesionales profesional ON profesional.id = cita.profesional_id
        WHERE cita.id = $1 AND ($3::boolean = FALSE OR solicitud.activo = TRUE) AND ($2::integer IS NULL OR
          (profesional.usuario_id = $2 AND profesional.activo = TRUE AND solicitud.activo = TRUE))
        FOR UPDATE OF cita
      `, [id, profesionalUsuarioId, gestion]);
      const cita = filas[0];
      if (!cita) throw new NotFoundException('La cita no existe.');
      if (!cita.activo) throw new BadRequestException('La cita está desactivada.');
      if (gestion && datos.observaciones !== cita.observaciones) {
        throw new BadRequestException('Las observaciones de la cita son de solo lectura.');
      }
      await this.validarDatos(manager, datos, cita);
      const cambioHorario = cita.fecha_inicio !== datos.fecha_inicio || cita.fecha_fin !== datos.fecha_fin;
      if (cambioHorario && !datos.reprogramada) throw new BadRequestException('Para cambiar el horario debe indicar que la cita está reprogramada.');
      const reprogramada = gestion ? cita.reprogramada || cambioHorario : datos.reprogramada;
      await this.validarDisponibilidadSolicitud(manager, cita.solicitud_id, datos, id);
      await manager.query(`
        UPDATE citas SET prioridad_id = $2, fecha_inicio = $3::timestamp, fecha_fin = $4::timestamp,
          profesional_id = $5, estado_id = $6, reprogramada = $7, observaciones = $8
        WHERE id = $1
      `, [id, datos.prioridad_id, datos.fecha_inicio, datos.fecha_fin, datos.profesional_id, datos.id_estado, reprogramada, datos.observaciones]);
      if (cambioHorario || cita.estado_id !== datos.id_estado) {
        await manager.query(`
          INSERT INTO citas_estados (cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
          VALUES ($1, $2, $3, $4::timestamp, $5::timestamp)
        `, [id, datos.id_estado, usuarioId, datos.fecha_inicio, datos.fecha_fin]);
      }
      return { solicitudId: cita.solicitud_id, notificacion: cambioHorario ? await this.notificacion.preparar(manager, id, 'reprogramada') : null };
  }

  async detalleGestion(id: number, usuarioId: number | null) {
    const citas: {
      prioridad_id: number; prioridad: string; profesional_id: number; profesional: string;
      id_estado: number; estado: string; fecha_inicio: string; fecha_fin: string;
      reprogramada: boolean; observaciones: string; solicitante: string;
    }[] = await this.dataSource.query(`
      SELECT cita.prioridad_id, prioridad.descripcion AS prioridad, cita.profesional_id,
        cargo.descripcion || ' - ' || usuario.nombre AS profesional,
        cita.estado_id AS id_estado, estado.descripcion AS estado,
        to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
        cita.reprogramada, cita.observaciones, solicitud.nombre_completo AS solicitante
      FROM citas cita
      JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
      JOIN solicitudes_asesorias solicitud ON solicitud.id = gestion.solicitud_id
      JOIN profesionales profesional ON profesional.id = cita.profesional_id
      JOIN usuarios usuario ON usuario.id = profesional.usuario_id
      JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
      JOIN m_prioridades prioridad ON prioridad.id = cita.prioridad_id
      JOIN m_estados_cita estado ON estado.id = cita.estado_id
      WHERE cita.id = $1 AND cita.activo = TRUE AND solicitud.activo = TRUE
        AND ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))
    `, [id, usuarioId]);
    if (!citas.length) throw new NotFoundException('La cita activa no está disponible.');
    const [opciones, opcionesGestion, periodo, seguimientos] = await Promise.all([
      this.opciones(),
      this.catalogos.opcionesGestion(),
      this.dataSource.getRepository(PeriodoEntity).findOne({
        select: { id: true, descripcion: true }, where: { es_actual: true, activo: true },
      }),
      this.dataSource.query(`
        WITH cita_autorizada AS (
          SELECT cita.id, cita.gestion_id, origen.solicitud_id
          FROM citas cita
          JOIN solicitudes_gestiones origen ON origen.gestion_id = cita.gestion_id
          JOIN solicitudes_asesorias solicitud ON solicitud.id = origen.solicitud_id
          JOIN profesionales profesional ON profesional.id = cita.profesional_id
          WHERE cita.id = $1 AND cita.activo = TRUE AND solicitud.activo = TRUE
            AND ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))
        )
        SELECT * FROM (
          SELECT 'gestion-' || gestion.id::text AS id, gestion.gestion AS descripcion,
            to_char(gestion.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, usuario.usuario,
            periodo.descripcion AS periodo, tipo.descripcion AS tipo, contacto.descripcion AS tipo_contacto,
            resultado.descripcion AS resultado, gestion.medio, gestion.agendo_cita, gestion.activo,
            gestion.tipo_id, gestion.tipo_contacto_id, gestion.resultado_id
          FROM cita_autorizada cita
          JOIN solicitudes_gestiones vinculo ON vinculo.solicitud_id = cita.solicitud_id
          JOIN gestiones gestion ON gestion.id = vinculo.gestion_id
            AND (gestion.cita_id = cita.id OR gestion.id = cita.gestion_id)
          JOIN usuarios usuario ON usuario.id = gestion.usuario_id
          LEFT JOIN m_periodos periodo ON periodo.id = gestion.periodo_id
          JOIN m_gestiones_tipos tipo ON tipo.id = gestion.tipo_id
          JOIN m_gestiones_tipos_contacto contacto ON contacto.id = gestion.tipo_contacto_id
          JOIN m_gestiones_resultados resultado ON resultado.id = gestion.resultado_id
        ) lista ORDER BY fecha DESC, id DESC
      `, [id, usuarioId]),
    ]);
    return { cita: citas[0], opciones, opcionesGestion, periodo, seguimientos };
  }

  async gestionar(id: number, datos: GestionarCitaDto, usuarioId: number, soloPropia: boolean) {
    const notificacion = await this.dataSource.transaction(async manager => {
      const periodo = await manager.findOne(PeriodoEntity, {
        where: { es_actual: true, activo: true }, lock: { mode: 'pessimistic_read' },
      });
      if (!periodo) throw new BadRequestException('No existe un período actual activo para registrar la gestión.');
      const [tipo, contacto, resultado] = await Promise.all([
        manager.existsBy(TipoGestionEntity, { id: datos.tipo_id, activo: true }),
        manager.existsBy(TipoContactoEntity, { id: datos.tipo_contacto_id, activo: true }),
        manager.existsBy(ResultadoGestionEntity, { id: datos.resultado_id, activo: true }),
      ]);
      if (!tipo) throw new BadRequestException('El tipo de gestión no existe o está inactivo.');
      if (!contacto) throw new BadRequestException('El tipo de contacto no existe o está inactivo.');
      if (!resultado) throw new BadRequestException('El resultado de gestión no existe o está inactivo.');
      const citaActualizada = await this.actualizarEnTransaccion(manager, id, { ...datos, reprogramada: datos.reprogramar }, usuarioId, soloPropia ? usuarioId : null, true);
      const gestiones: { id: number }[] = await manager.query(`
        INSERT INTO gestiones
          (tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id, periodo_id, cita_id)
        VALUES ($1, $2, $3, $4, TRUE, $5, TRUE, $6, $7, $8) RETURNING id
      `, [datos.tipo_id, datos.tipo_contacto_id, datos.resultado_id, datos.medio || null, datos.gestion, usuarioId, periodo.id, id]);
      await manager.query('INSERT INTO solicitudes_gestiones (solicitud_id, gestion_id) VALUES ($1, $2)',
        [citaActualizada.solicitudId, gestiones[0].id]);
      return citaActualizada.notificacion;
    });
    return { correo_cita: notificacion ? await this.notificacion.enviar(notificacion) : null };
  }

  async historial(id: number, usuarioId?: number, soloActiva = false) {
    const autorizacion = usuarioId !== undefined ? `
      AND cita.activo = TRUE AND EXISTS (
        SELECT 1 FROM profesionales profesional
        JOIN solicitudes_gestiones gestion ON gestion.gestion_id = cita.gestion_id
        JOIN solicitudes_asesorias solicitud ON solicitud.id = gestion.solicitud_id
        WHERE profesional.id = cita.profesional_id AND profesional.usuario_id = $2
          AND profesional.activo = TRUE AND solicitud.activo = TRUE
      )
    ` : soloActiva ? `
      AND cita.activo = TRUE AND EXISTS (
        SELECT 1 FROM solicitudes_gestiones gestion
        JOIN solicitudes_asesorias solicitud ON solicitud.id = gestion.solicitud_id
        WHERE gestion.gestion_id = cita.gestion_id AND solicitud.activo = TRUE
      )
    ` : '';
    const parametros = usuarioId === undefined ? [id] : [id, usuarioId];
    const existe: { existe: boolean }[] = await this.dataSource.query(
      `SELECT EXISTS(SELECT 1 FROM citas cita JOIN solicitudes_gestiones origen ON origen.gestion_id = cita.gestion_id WHERE cita.id = $1 ${autorizacion}) AS existe`,
      parametros,
    );
    if (!existe[0].existe) throw new NotFoundException('La cita no existe.');
    return this.dataSource.query(`
      SELECT historial.id, to_char(historial.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        historial.estado_id, estado.descripcion AS estado, usuario.usuario,
        to_char(historial.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(historial.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
      FROM citas_estados historial
      JOIN citas cita ON cita.id = historial.cita_id
      JOIN solicitudes_gestiones origen ON origen.gestion_id = cita.gestion_id
      JOIN m_estados_cita estado ON estado.id = historial.estado_id
      JOIN usuarios usuario ON usuario.id = historial.usuario_id
      WHERE historial.cita_id = $1 ${autorizacion} ORDER BY historial.fecha, historial.id
    `, parametros);
  }
}
