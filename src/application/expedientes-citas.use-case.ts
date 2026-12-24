import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { DatosCitaDto, GestionarCitaDto, HorarioCitaDto } from '../routes/dto/solicitud-cita.dto';
import { CatalogosGestionUseCase } from './catalogos-gestion.use-case';
import { SolicitudesCitasUseCase } from './solicitudes-citas.use-case';
import { NotificacionCitaService } from './notificacion-cita.service';

type CitaActual = {
  expediente_id: number; prioridad_id: number; profesional_id: number; estado_id: number;
  fecha_inicio: string; fecha_fin: string; reprogramada: boolean; observaciones: string;
};

@Injectable()
export class ExpedientesCitasUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly catalogos: CatalogosGestionUseCase,
    private readonly solicitudesCitas: SolicitudesCitasUseCase,
    private readonly notificacion: NotificacionCitaService,
  ) {}

  private validarHorario(datos: HorarioCitaDto): void {
    if (datos.fecha_fin <= datos.fecha_inicio) throw new BadRequestException('La fecha final debe ser posterior a la fecha inicial.');
  }

  async disponibilidadExpediente(expedienteId: number, datos: HorarioCitaDto) {
    this.validarHorario(datos);
    const registros: { id: number }[] = await this.dataSource.query('SELECT id FROM expedientes WHERE id = $1', [expedienteId]);
    if (!registros.length) throw new NotFoundException('El expediente no existe.');
    const cruces = await this.buscarCruces(this.dataSource.manager, expedienteId, datos);
    return { disponible: cruces.length === 0, cruces };
  }

  private buscarCruces(manager: EntityManager, expedienteId: number, datos: HorarioCitaDto, citaId: number | null = null): Promise<{ fecha_inicio: string; fecha_fin: string }[]> {
    return manager.query(`
      SELECT to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
      FROM citas cita JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
      WHERE vinculo.expediente_id = $1 AND cita.activo = TRUE
        AND cita.fecha_inicio < $3::timestamp AND cita.fecha_fin > $2::timestamp
        AND ($4::integer IS NULL OR cita.id <> $4)
      ORDER BY cita.fecha_inicio, cita.id
    `, [expedienteId, datos.fecha_inicio, datos.fecha_fin, citaId]);
  }

  private async validarDisponibilidad(manager: EntityManager, expedienteId: number, datos: HorarioCitaDto, citaId: number | null = null): Promise<void> {
    const registros: { id: number }[] = await manager.query('SELECT id FROM expedientes WHERE id = $1 FOR NO KEY UPDATE', [expedienteId]);
    if (!registros.length) throw new NotFoundException('El expediente no existe.');
    if ((await this.buscarCruces(manager, expedienteId, datos, citaId)).length) {
      throw new BadRequestException('Ya se tiene una cita agendada para este expediente en ese horario.');
    }
  }

  private async validarDatos(manager: EntityManager, datos: DatosCitaDto, actual?: CitaActual): Promise<void> {
    this.validarHorario(datos);
    const referencias = [
      ['m_prioridades', datos.prioridad_id, actual?.prioridad_id, 'La prioridad'],
      ['profesionales', datos.profesional_id, actual?.profesional_id, 'El profesional'],
      ['m_estados_cita', datos.id_estado, actual?.estado_id, 'El estado de cita'],
    ] as const;
    for (const [tabla, id, previo, nombre] of referencias) {
      const registros: { id: number }[] = await manager.query(
        `SELECT id FROM ${tabla} WHERE id = $1 AND (activo = TRUE OR id = $2)`, [id, previo ?? null],
      );
      if (!registros.length) throw new BadRequestException(`${nombre} no existe o está inactivo.`);
    }
  }

  async crear(manager: EntityManager, expedienteId: number, gestionId: number, periodoId: number, datos: DatosCitaDto, usuarioId: number): Promise<number> {
    await this.validarDatos(manager, datos);
    await this.validarDisponibilidad(manager, expedienteId, datos);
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

  listarAgenda(periodoId: number, profesionalId: number) {
    return this.listar(periodoId, profesionalId, null);
  }

  listarProfesional(usuarioId: number) {
    return this.listar(null, null, usuarioId);
  }

  async listarExpediente(expedienteId: number) {
    const registros: { id: number }[] = await this.dataSource.query('SELECT id FROM expedientes WHERE id = $1', [expedienteId]);
    if (!registros.length) throw new NotFoundException('El expediente no existe.');
    return this.listar(null, null, null, expedienteId);
  }

  private listar(periodoId: number | null, profesionalId: number | null, usuarioId: number | null, expedienteId: number | null = null) {
    return this.dataSource.query(`
      SELECT cita.id, 'expediente' AS origen, 'expediente-' || cita.id::text AS clave,
        e.id AS expediente_id, NULL::integer AS solicitud_id, e.nombre_completo AS solicitante,
        identificacion.descripcion AS tipo_identificacion, e.numero_identificacion,
        periodo.descripcion AS periodo, prioridad.descripcion AS prioridad, estado.descripcion AS estado,
        cargo.descripcion || ' - ' || profesional_usuario.nombre AS profesional,
        creador.usuario AS usuario, to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin, cita.reprogramada, cita.observaciones
      FROM citas cita JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
      JOIN expedientes e ON e.id = vinculo.expediente_id
      JOIN profesionales profesional ON profesional.id = cita.profesional_id
      JOIN usuarios profesional_usuario ON profesional_usuario.id = profesional.usuario_id
      JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
      JOIN m_tipos_identificacion identificacion ON identificacion.id = e.tipo_identificacion_id
      JOIN m_periodos periodo ON periodo.id = cita.periodo_id
      JOIN m_prioridades prioridad ON prioridad.id = cita.prioridad_id
      JOIN m_estados_cita estado ON estado.id = cita.estado_id
      JOIN usuarios creador ON creador.id = cita.usuario_id
      WHERE cita.activo = TRUE AND ($1::integer IS NULL OR cita.periodo_id = $1)
        AND ($2::integer IS NULL OR cita.profesional_id = $2)
        AND ($3::integer IS NULL OR (profesional.usuario_id = $3 AND profesional.activo = TRUE))
        AND ($4::integer IS NULL OR vinculo.expediente_id = $4)
      ORDER BY cita.fecha_inicio DESC, cita.id DESC
    `, [periodoId, profesionalId, usuarioId, expedienteId]);
  }

  async historial(id: number, usuarioId: number | null = null) {
    const existe: { existe: boolean }[] = await this.dataSource.query(`
      SELECT EXISTS (SELECT 1 FROM citas cita
        JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
        JOIN profesionales profesional ON profesional.id = cita.profesional_id
        WHERE cita.id = $1 AND cita.activo = TRUE AND
          ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))) AS existe
    `, [id, usuarioId]);
    if (!existe[0].existe) throw new NotFoundException('La cita activa no está disponible.');
    return this.dataSource.query(`
      SELECT h.id, to_char(h.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, h.estado_id,
        estado.descripcion AS estado, usuario.usuario,
        to_char(h.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(h.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
      FROM citas_estados h JOIN m_estados_cita estado ON estado.id = h.estado_id
      JOIN usuarios usuario ON usuario.id = h.usuario_id
      WHERE h.cita_id = $1 ORDER BY h.fecha, h.id
    `, [id]);
  }

  async detalleGestion(id: number, usuarioId: number | null) {
    const filas: object[] = await this.dataSource.query(`
      SELECT cita.prioridad_id, prioridad.descripcion AS prioridad, cita.profesional_id,
        cargo.descripcion || ' - ' || usuario.nombre AS profesional,
        cita.estado_id AS id_estado, estado.descripcion AS estado,
        to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
        cita.reprogramada, cita.observaciones, e.nombre_completo AS solicitante
      FROM citas cita JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
      JOIN expedientes e ON e.id = vinculo.expediente_id
      JOIN profesionales profesional ON profesional.id = cita.profesional_id
      JOIN usuarios usuario ON usuario.id = profesional.usuario_id
      JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
      JOIN m_prioridades prioridad ON prioridad.id = cita.prioridad_id
      JOIN m_estados_cita estado ON estado.id = cita.estado_id
      WHERE cita.id = $1 AND cita.activo = TRUE
        AND ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))
    `, [id, usuarioId]);
    if (!filas.length) throw new NotFoundException('La cita activa no está disponible.');
    const [opciones, opcionesGestion, periodo, seguimientos] = await Promise.all([
      this.solicitudesCitas.opciones(),
      this.catalogos.opcionesGestion(),
      this.dataSource.query('SELECT id, descripcion FROM m_periodos WHERE es_actual = TRUE AND activo = TRUE LIMIT 1'),
      this.dataSource.query(`
        SELECT 'gestion-' || g.id::text AS id, g.gestion AS descripcion,
          to_char(g.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, u.usuario,
          p.descripcion AS periodo, t.descripcion AS tipo, c.descripcion AS tipo_contacto,
          r.descripcion AS resultado, g.medio, g.agendo_cita, g.activo, g.tipo_id, g.tipo_contacto_id, g.resultado_id
        FROM expedientes_gestiones vinculo
        JOIN gestiones g ON g.id = vinculo.gestion_id
        JOIN citas cita ON cita.id = g.cita_id
        JOIN expedientes_gestiones cita_vinculo ON cita_vinculo.gestion_id = cita.gestion_id AND cita_vinculo.expediente_id = vinculo.expediente_id
        JOIN profesionales profesional ON profesional.id = cita.profesional_id
        JOIN usuarios u ON u.id = g.usuario_id LEFT JOIN m_periodos p ON p.id = g.periodo_id
        JOIN m_gestiones_tipos t ON t.id = g.tipo_id JOIN m_gestiones_tipos_contacto c ON c.id = g.tipo_contacto_id
        JOIN m_gestiones_resultados r ON r.id = g.resultado_id
        WHERE cita.id = $1 AND cita.activo = TRUE
          AND ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))
        ORDER BY g.fecha DESC, g.id DESC
      `, [id, usuarioId]),
    ]);
    return { cita: filas[0], opciones, opcionesGestion, periodo: periodo[0] ?? null, seguimientos };
  }

  async gestionar(id: number, datos: GestionarCitaDto, usuarioId: number, soloPropia: boolean) {
    const notificacion = await this.dataSource.transaction(async manager => {
      const filas: CitaActual[] = await manager.query(`
        SELECT vinculo.expediente_id, cita.prioridad_id, cita.profesional_id, cita.estado_id,
          to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
          to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
          cita.reprogramada, cita.observaciones
        FROM citas cita JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = cita.gestion_id
        JOIN profesionales profesional ON profesional.id = cita.profesional_id
        WHERE cita.id = $1 AND cita.activo = TRUE AND
          ($2::integer IS NULL OR (profesional.usuario_id = $2 AND profesional.activo = TRUE))
        FOR UPDATE OF cita
      `, [id, soloPropia ? usuarioId : null]);
      const actual = filas[0];
      if (!actual) throw new NotFoundException('La cita activa no está disponible.');
      if (datos.observaciones !== actual.observaciones) throw new BadRequestException('Las observaciones de la cita son de solo lectura.');
      await this.validarDatos(manager, datos, actual);
      const cambioHorario = actual.fecha_inicio !== datos.fecha_inicio || actual.fecha_fin !== datos.fecha_fin;
      if (cambioHorario && !datos.reprogramar) throw new BadRequestException('Para cambiar el horario debe indicar que la cita está reprogramada.');
      await this.validarDisponibilidad(manager, actual.expediente_id, datos, id);
      const periodos: { id: number }[] = await manager.query('SELECT id FROM m_periodos WHERE es_actual = TRUE AND activo = TRUE FOR SHARE');
      if (!periodos.length) throw new BadRequestException('No existe un período actual activo para registrar la gestión.');
      for (const [tabla, valor, nombre] of [
        ['m_gestiones_tipos', datos.tipo_id, 'El tipo de gestión'],
        ['m_gestiones_tipos_contacto', datos.tipo_contacto_id, 'El tipo de contacto'],
        ['m_gestiones_resultados', datos.resultado_id, 'El resultado de gestión'],
      ] as const) {
        const validos: { id: number }[] = await manager.query(`SELECT id FROM ${tabla} WHERE id = $1 AND activo = TRUE`, [valor]);
        if (!validos.length) throw new BadRequestException(`${nombre} no existe o está inactivo.`);
      }
      await manager.query(`
        UPDATE citas SET prioridad_id = $2, fecha_inicio = $3::timestamp, fecha_fin = $4::timestamp,
          profesional_id = $5, estado_id = $6, reprogramada = $7 WHERE id = $1
      `, [id, datos.prioridad_id, datos.fecha_inicio, datos.fecha_fin, datos.profesional_id, datos.id_estado, actual.reprogramada || cambioHorario]);
      if (cambioHorario || actual.estado_id !== datos.id_estado) {
        await manager.query(`
          INSERT INTO citas_estados (cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
          VALUES ($1, $2, $3, $4::timestamp, $5::timestamp)
        `, [id, datos.id_estado, usuarioId, datos.fecha_inicio, datos.fecha_fin]);
      }
      const gestiones: { id: number }[] = await manager.query(`
        INSERT INTO gestiones
          (tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id, periodo_id, cita_id)
        VALUES ($1, $2, $3, $4, TRUE, $5, TRUE, $6, $7, $8) RETURNING id
      `, [datos.tipo_id, datos.tipo_contacto_id, datos.resultado_id, datos.medio || null, datos.gestion, usuarioId, periodos[0].id, id]);
      await manager.query('INSERT INTO expedientes_gestiones (expediente_id, gestion_id) VALUES ($1, $2)',
        [actual.expediente_id, gestiones[0].id]);
      return cambioHorario ? this.notificacion.preparar(manager, id, 'reprogramada') : null;
    });
    return { correo_cita: notificacion ? await this.notificacion.enviar(notificacion) : null };
  }
}
