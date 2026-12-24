import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CrearCspDto, GuardarCspDto, GuardarSesionCspDto } from '../routes/dto/sesiones-csp.dto';

const campos = [
  'periodo_id', 'estado_id', 'profesional_id', 'tipo_identificacion_id', 'numero_identificacion',
  'nombre_completo', 'correo', 'telefono', 'direccion', 'fecha_nacimiento', 'programa_id', 'semestre',
  'estado_civil_id', 'motivo_id', 'motivo_descripcion', 'acudiente_tipo_identificacion_id',
  'acudiente_numero_identificacion', 'acudiente_nombre_completo', 'acudiente_telefono',
  'acudiente_correo', 'acudiente_direccion', 'acudiente_parentesco_id',
] as const;
const referencias = [
  ['periodo_id', 'm_periodos'], ['estado_id', 'm_estados_sesiones_csp'],
  ['profesional_id', 'profesionales'], ['tipo_identificacion_id', 'm_tipos_identificacion'],
  ['programa_id', 'm_programas'], ['estado_civil_id', 'm_estados_civil'],
  ['motivo_id', 'm_motivos'], ['acudiente_tipo_identificacion_id', 'm_tipos_identificacion'],
  ['acudiente_parentesco_id', 'm_parentescos'],
] as const;

@Injectable()
export class SesionesCspUseCase {
  constructor(private readonly db: DataSource) {}

  async opciones() {
    const [periodos, estados, profesionales, tiposIdentificacion, programas, estadosCivil, motivos, parentescos] = await Promise.all([
      this.db.query('SELECT id, descripcion, activo, es_actual FROM m_periodos ORDER BY id DESC'),
      this.db.query('SELECT id, descripcion, activo FROM m_estados_sesiones_csp ORDER BY descripcion, id'),
      this.db.query(`SELECT p.id, c.descripcion || ' - ' || u.nombre AS descripcion, p.activo
        FROM profesionales p JOIN usuarios u ON u.id=p.usuario_id JOIN m_cargos c ON c.id=p.cargo_id ORDER BY u.nombre, p.id`),
      this.db.query('SELECT id, descripcion, activo FROM m_tipos_identificacion ORDER BY descripcion, id'),
      this.db.query('SELECT id, descripcion, activo FROM m_programas ORDER BY descripcion, id'),
      this.db.query('SELECT id, descripcion, activo FROM m_estados_civil ORDER BY descripcion, id'),
      this.db.query('SELECT id, descripcion, activo FROM m_motivos ORDER BY descripcion, id'),
      this.db.query('SELECT id, descripcion, activo FROM m_parentescos ORDER BY descripcion, id'),
    ]);
    return { periodos, estados, profesionales, tiposIdentificacion, programas, estadosCivil, motivos, parentescos };
  }

  buscarExpedientes(q: string) {
    return this.db.query(`
      SELECT e.id, estado.descripcion AS estado, e.tipo_identificacion_id, i.abreviatura AS tipo_identificacion,
        e.numero_identificacion, e.nombre_completo, e.correo, e.telefono, e.direccion,
        to_char(e.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        e.programa_id, e.semestre, e.estado_civil_id, e.profesional_id,
        e.acudiente_tipo_identificacion_id, e.acudiente_numero_identificacion,
        e.acudiente_nombre_completo, e.acudiente_telefono, e.acudiente_correo,
        e.acudiente_direccion, e.acudiente_parentesco_id
      FROM expedientes e JOIN m_tipos_identificacion i ON i.id=e.tipo_identificacion_id
      JOIN m_estados_expediente estado ON estado.id=e.estado_id
      WHERE position(upper($1) in upper(e.numero_identificacion))>0 OR position(upper($1) in upper(e.nombre_completo))>0
      ORDER BY e.nombre_completo, e.id LIMIT 50
    `, [q]);
  }

  listar(usuarioId?: number, expedienteId?: number) {
    return this.db.query(`
      SELECT c.id, to_char(c.fecha,'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, c.periodo_id,
        p.descripcion AS periodo, c.estado_id, estado.descripcion AS estado, c.profesional_id,
        u.nombre AS profesional, cargo.descripcion || ' - ' || u.nombre AS profesional_cargo,
        c.numero_identificacion, c.nombre_completo, c.activo,
        motivo.descripcion AS motivo, c.motivo_descripcion,
        e.expediente_id, estado_expediente.descripcion AS expediente_estado,
        tipo_expediente.abreviatura AS expediente_tipo_identificacion,
        expediente.numero_identificacion AS expediente_numero_identificacion,
        expediente.nombre_completo AS expediente_nombre_completo, creador.usuario,
        (SELECT COUNT(*)::integer FROM csp_sesiones sesion WHERE sesion.csp_id=c.id AND sesion.activo=TRUE) AS cantidad_sesiones
      FROM csp c JOIN m_periodos p ON p.id=c.periodo_id
      JOIN m_estados_sesiones_csp estado ON estado.id=c.estado_id
      JOIN profesionales profesional ON profesional.id=c.profesional_id
      JOIN m_cargos cargo ON cargo.id=profesional.cargo_id
      JOIN usuarios u ON u.id=profesional.usuario_id JOIN usuarios creador ON creador.id=c.usuario_id
      JOIN m_motivos motivo ON motivo.id=c.motivo_id
      JOIN expedientes_csp e ON e.csp_id=c.id
      JOIN expedientes expediente ON expediente.id=e.expediente_id
      JOIN m_estados_expediente estado_expediente ON estado_expediente.id=expediente.estado_id
      JOIN m_tipos_identificacion tipo_expediente ON tipo_expediente.id=expediente.tipo_identificacion_id
      WHERE ($1::integer IS NULL OR (profesional.usuario_id=$1 AND profesional.activo=TRUE))
        AND ($2::integer IS NULL OR e.expediente_id=$2)
      ORDER BY c.fecha DESC,c.id DESC
    `, [usuarioId ?? null, expedienteId ?? null]);
  }

  private async obtener(manager: EntityManager, id: number, usuarioId?: number, bloquear = false) {
    const rows: (GuardarCspDto & { id: number; activo: boolean; expediente_id: number })[] = await manager.query(`
      SELECT c.*, to_char(c.fecha_nacimiento,'YYYY-MM-DD') AS fecha_nacimiento, e.expediente_id,
        estado_expediente.descripcion AS expediente_estado,
        tipo_expediente.abreviatura AS expediente_tipo_identificacion,
        expediente.numero_identificacion AS expediente_numero_identificacion,
        expediente.nombre_completo AS expediente_nombre_completo
      FROM csp c JOIN profesionales p ON p.id=c.profesional_id JOIN expedientes_csp e ON e.csp_id=c.id
      JOIN expedientes expediente ON expediente.id=e.expediente_id
      JOIN m_estados_expediente estado_expediente ON estado_expediente.id=expediente.estado_id
      JOIN m_tipos_identificacion tipo_expediente ON tipo_expediente.id=expediente.tipo_identificacion_id
      WHERE c.id=$1 AND ($2::integer IS NULL OR (p.usuario_id=$2 AND p.activo=TRUE))
      ${bloquear ? 'FOR UPDATE OF c' : ''}
    `, [id, usuarioId ?? null]);
    if (!rows.length) throw new NotFoundException('El registro CSP no existe o no está asignado.');
    return rows[0];
  }

  buscar(id: number, usuarioId?: number) { return this.obtener(this.db.manager, id, usuarioId); }

  private async validar(manager: EntityManager, datos: GuardarCspDto, anterior?: GuardarCspDto) {
    for (const [campo, tabla] of referencias) {
      const existe: { id: number }[] = await manager.query(
        `SELECT id FROM ${tabla} WHERE id=$1 AND (activo=TRUE OR id=$2)`, [datos[campo], anterior?.[campo] ?? null],
      );
      if (!existe.length) throw new BadRequestException(`La referencia ${campo} no existe o está inactiva.`);
    }
  }

  async crear(datos: CrearCspDto, usuarioId: number) {
    return this.db.transaction(async manager => {
      const expediente: { id: number }[] = await manager.query('SELECT id FROM expedientes WHERE id=$1', [datos.expediente_id]);
      if (!expediente.length) throw new BadRequestException('El expediente no existe.');
      await this.validar(manager, datos);
      const [row]: { id: number }[] = await manager.query(
        `INSERT INTO csp (${campos.join(',')},usuario_id) VALUES (${campos.map((_, i) => `$${i + 1}`).join(',')},$${campos.length + 1}) RETURNING id`,
        [...campos.map(campo => datos[campo]), usuarioId],
      );
      await manager.query('INSERT INTO expedientes_csp (expediente_id,csp_id) VALUES ($1,$2)', [datos.expediente_id, row.id]);
      await manager.query('INSERT INTO csp_sesiones_estados (csp_id,estado_id,usuario_id) VALUES ($1,$2,$3)', [row.id, datos.estado_id, usuarioId]);
      return row;
    });
  }

  async actualizar(id: number, datos: GuardarCspDto, usuarioId: number, profesional?: number) {
    return this.db.transaction(async manager => {
      const anterior = await this.obtener(manager, id, profesional, true);
      if (!anterior.activo) throw new BadRequestException('El registro CSP está inactivo.');
      await this.validar(manager, datos, anterior);
      await manager.query(`UPDATE csp SET ${campos.map((campo, i) => `${campo}=$${i + 2}`).join(',')},
        updated_at=CURRENT_TIMESTAMP WHERE id=$1`, [id, ...campos.map(campo => datos[campo])]);
      if (anterior.estado_id !== datos.estado_id) {
        await manager.query('INSERT INTO csp_sesiones_estados (csp_id,estado_id,usuario_id) VALUES ($1,$2,$3)', [id, datos.estado_id, usuarioId]);
      }
      return { id };
    });
  }

  async eliminar(id: number, profesional?: number) {
    await this.db.transaction(async manager => {
      const registro = await this.obtener(manager, id, profesional, true);
      if (!registro.activo) throw new BadRequestException('El registro CSP ya está inactivo.');
      await manager.query('UPDATE csp SET activo=FALSE,updated_at=CURRENT_TIMESTAMP WHERE id=$1', [id]);
    });
  }

  async historial(id: number, profesional?: number) {
    return this.db.transaction(async manager => {
      await this.obtener(manager, id, profesional, true);
      return manager.query(`SELECT h.id,to_char(h.fecha,'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        h.estado_id,e.descripcion AS estado,u.usuario FROM csp_sesiones_estados h
        JOIN m_estados_sesiones_csp e ON e.id=h.estado_id JOIN usuarios u ON u.id=h.usuario_id
        WHERE h.csp_id=$1 ORDER BY h.fecha,h.id`, [id]);
    });
  }

  async sesiones(id: number, profesional?: number) {
    return this.db.transaction(async manager => {
      await this.obtener(manager, id, profesional, true);
      return manager.query(`SELECT s.*,to_char(s.fecha,'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        p.descripcion AS periodo,u.usuario FROM csp_sesiones s
        JOIN m_periodos p ON p.id=s.periodo_id JOIN usuarios u ON u.id=s.usuario_id
        WHERE s.csp_id=$1 ORDER BY s.fecha DESC,s.id DESC`, [id]);
    });
  }

  async guardarSesion(id: number, datos: GuardarSesionCspDto, usuarioId: number, profesional?: number, sesionId?: number) {
    return this.db.transaction(async manager => {
      const registro = await this.obtener(manager, id, profesional, true);
      if (!registro.activo) throw new BadRequestException('El registro CSP está inactivo.');
      let anterior: { periodo_id: number; activo: boolean } | undefined;
      if (sesionId !== undefined) {
        [anterior] = await manager.query('SELECT periodo_id,activo FROM csp_sesiones WHERE id=$1 AND csp_id=$2 FOR UPDATE', [sesionId, id]);
        if (!anterior) throw new NotFoundException('La sesión no existe.');
        if (!anterior.activo) throw new BadRequestException('La sesión está inactiva.');
      }
      const periodo: { id: number }[] = await manager.query(
        'SELECT id FROM m_periodos WHERE id=$1 AND (activo=TRUE OR id=$2)', [datos.periodo_id, anterior?.periodo_id ?? null],
      );
      if (!periodo.length) throw new BadRequestException('El período no existe o está inactivo.');
      if (sesionId === undefined) {
        const [row]: { id: number }[] = await manager.query(
          'INSERT INTO csp_sesiones (csp_id,periodo_id,asistencia,temas,observaciones,usuario_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
          [id, datos.periodo_id, datos.asistencia, datos.temas, datos.observaciones, usuarioId],
        );
        return row;
      }
      await manager.query('UPDATE csp_sesiones SET periodo_id=$3,asistencia=$4,temas=$5,observaciones=$6,updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND csp_id=$2',
        [sesionId, id, datos.periodo_id, datos.asistencia, datos.temas, datos.observaciones]);
      return { id: sesionId };
    });
  }

  async eliminarSesion(id: number, sesionId: number, profesional?: number) {
    await this.db.transaction(async manager => {
      const registro = await this.obtener(manager, id, profesional, true);
      if (!registro.activo) throw new BadRequestException('El registro CSP está inactivo.');
      const result: { id: number }[] = await manager.query(
        'UPDATE csp_sesiones SET activo=FALSE,updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND csp_id=$2 AND activo=TRUE RETURNING id', [sesionId, id],
      );
      if (!result.length) throw new NotFoundException('La sesión no existe o está inactiva.');
    });
  }
}
