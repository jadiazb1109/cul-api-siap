import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CrearSolicitudGestionDto } from '../routes/dto/solicitud-gestion.dto';
import { ExpedientesCitasUseCase } from './expedientes-citas.use-case';
import { NotificacionCitaService } from './notificacion-cita.service';

@Injectable()
export class ExpedientesGestionesUseCase {
  constructor(private readonly dataSource: DataSource, private readonly citas: ExpedientesCitasUseCase, private readonly notificacion: NotificacionCitaService) {}

  async listar(expedienteId: number) {
    const expedientes: { id: number }[] = await this.dataSource.query('SELECT id FROM expedientes WHERE id = $1', [expedienteId]);
    if (!expedientes.length) throw new NotFoundException('El expediente no existe.');
    return this.dataSource.query(`
      SELECT g.id, to_char(g.created_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS created_at,
        to_char(g.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, g.periodo_id, periodo.descripcion AS periodo,
        g.tipo_id, g.tipo_contacto_id, g.resultado_id, tipo.descripcion AS tipo,
        contacto.descripcion AS tipo_contacto, resultado.descripcion AS resultado,
        g.medio, g.agendo_cita, cita.id AS cita_id, cita.gestion_id = g.id AS cita_es_origen,
        to_char(cita.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS cita_fecha,
        cita.activo AS cita_activa, cita.prioridad_id AS cita_prioridad_id,
        prioridad.descripcion AS cita_prioridad,
        to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS cita_fecha_inicio,
        to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS cita_fecha_fin,
        cita.profesional_id AS cita_profesional_id,
        cargo.descripcion || ' - ' || profesional_usuario.nombre AS cita_profesional,
        cita.estado_id AS cita_estado_id, estado.descripcion AS cita_estado,
        cita.observaciones AS cita_observaciones, cita.reprogramada AS cita_reprogramada,
        cita_usuario.usuario AS cita_usuario, g.gestion, g.activo, usuario.usuario
      FROM gestiones g
      JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = g.id
      JOIN m_gestiones_tipos tipo ON tipo.id = g.tipo_id
      JOIN m_gestiones_tipos_contacto contacto ON contacto.id = g.tipo_contacto_id
      JOIN m_gestiones_resultados resultado ON resultado.id = g.resultado_id
      JOIN usuarios usuario ON usuario.id = g.usuario_id
      LEFT JOIN m_periodos periodo ON periodo.id = g.periodo_id
      LEFT JOIN citas cita ON cita.id = g.cita_id AND EXISTS (
        SELECT 1 FROM expedientes_gestiones origen
        WHERE origen.gestion_id = cita.gestion_id AND origen.expediente_id = vinculo.expediente_id
      )
      LEFT JOIN m_prioridades prioridad ON prioridad.id = cita.prioridad_id
      LEFT JOIN m_estados_cita estado ON estado.id = cita.estado_id
      LEFT JOIN profesionales profesional ON profesional.id = cita.profesional_id
      LEFT JOIN usuarios profesional_usuario ON profesional_usuario.id = profesional.usuario_id
      LEFT JOIN usuarios cita_usuario ON cita_usuario.id = cita.usuario_id
      LEFT JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
      WHERE vinculo.expediente_id = $1 ORDER BY g.fecha DESC, g.id DESC
    `, [expedienteId]);
  }

  async crear(expedienteId: number, datos: CrearSolicitudGestionDto, usuarioId: number) {
    if (!!datos.agendo_cita !== !!datos.cita) throw new BadRequestException('Debe proporcionar los datos de la cita solo cuando se agenda una cita.');
    if (datos.cita && datos.activo === false) throw new BadRequestException('No se puede registrar una cita en una gestión inactiva.');
    const { notificacion, ...resultado } = await this.dataSource.transaction(async manager => {
      const expedientes: { id: number }[] = await manager.query('SELECT id FROM expedientes WHERE id = $1', [expedienteId]);
      if (!expedientes.length) throw new NotFoundException('El expediente no existe.');
      const periodos: { id: number; descripcion: string }[] = await manager.query(
        'SELECT id, descripcion FROM m_periodos WHERE es_actual = TRUE AND activo = TRUE FOR SHARE',
      );
      if (!periodos.length) throw new BadRequestException('No existe un período actual activo para registrar la gestión.');
      for (const [tabla, id, nombre] of [
        ['m_gestiones_tipos', datos.tipo_id, 'El tipo de gestión'],
        ['m_gestiones_tipos_contacto', datos.tipo_contacto_id, 'El tipo de contacto'],
        ['m_gestiones_resultados', datos.resultado_id, 'El resultado de gestión'],
      ] as const) {
        const filas: { id: number }[] = await manager.query(`SELECT id FROM ${tabla} WHERE id = $1 AND activo = TRUE`, [id]);
        if (!filas.length) throw new BadRequestException(`${nombre} no existe o está inactivo.`);
      }
      const filas: { id: number }[] = await manager.query(`
        INSERT INTO gestiones
          (tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id, periodo_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id
      `, [datos.tipo_id, datos.tipo_contacto_id, datos.resultado_id, datos.medio || null,
        datos.agendo_cita ?? false, datos.gestion, datos.activo ?? true, usuarioId, periodos[0].id]);
      await manager.query('INSERT INTO expedientes_gestiones (expediente_id, gestion_id) VALUES ($1, $2)', [expedienteId, filas[0].id]);
      const citaId = datos.cita ? await this.citas.crear(manager, expedienteId, filas[0].id, periodos[0].id, datos.cita, usuarioId) : null;
      return { id: filas[0].id, periodo: periodos[0], notificacion: citaId ? await this.notificacion.preparar(manager, citaId, 'creada') : null };
    });
    return { ...resultado, correo_cita: notificacion ? await this.notificacion.enviar(notificacion) : null };
  }

  async eliminar(expedienteId: number, gestionId: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const filas: { id: number; activo: boolean }[] = await manager.query(
        `SELECT g.id, g.activo FROM gestiones g
         JOIN expedientes_gestiones vinculo ON vinculo.gestion_id = g.id
         WHERE g.id = $1 AND vinculo.expediente_id = $2 FOR UPDATE OF g`,
        [gestionId, expedienteId],
      );
      const gestion = filas[0];
      if (!gestion) throw new NotFoundException('La gestión no existe en este expediente.');
      if (!gestion.activo) throw new BadRequestException('La gestión ya está desactivada.');
      await manager.query('UPDATE citas SET activo = FALSE WHERE gestion_id = $1 AND activo = TRUE', [gestionId]);
      await manager.query('UPDATE gestiones SET activo = FALSE WHERE id = $1', [gestionId]);
    });
  }
}
