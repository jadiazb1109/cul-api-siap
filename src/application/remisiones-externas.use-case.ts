import { BadRequestException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CrearRemisionExternaDto, EpsDto, RemisionExternaDto } from '../routes/dto/remisiones-externas.dto';
import { CorreoService } from '../infrastructure/mail/correo.service';
import { variablesPlantillaNotificacion } from '../infrastructure/mail/notificaciones-plantillas';

const campos = [
  'periodo_id', 'eps_id', 'eps_contacto', 'eps_telefono', 'eps_correo',
  'tipo_identificacion_id', 'numero_identificacion',
  'lugar_expedicion_identificacion', 'nombre_completo', 'correo', 'telefono',
  'fecha_nacimiento', 'genero_id', 'acudiente_nombre_completo', 'acudiente_telefono',
  'acudiente_parentesco_id', 'motivo_id', 'motivo_descripcion',
] as const;
const referencias = [
  ['periodo_id', 'm_periodos', 'El período'],
  ['eps_id', 'eps', 'La EPS'],
  ['tipo_identificacion_id', 'm_tipos_identificacion', 'El tipo de identificación'],
  ['genero_id', 'm_generos', 'El género'],
  ['acudiente_parentesco_id', 'm_parentescos', 'El parentesco del acudiente'],
  ['motivo_id', 'm_motivos', 'El motivo'],
] as const;

@Injectable()
export class RemisionesExternasUseCase {
  constructor(private readonly dataSource: DataSource, private readonly correo: CorreoService) {}

  listarEps() {
    return this.dataSource.query('SELECT * FROM eps ORDER BY eps, id');
  }

  async buscarEps(id: number) {
    const rows: object[] = await this.dataSource.query('SELECT * FROM eps WHERE id = $1', [id]);
    if (!rows.length) throw new NotFoundException('La EPS no existe.');
    return rows[0];
  }

  async guardarEps(dto: EpsDto, id?: number) {
    const values = [dto.eps, dto.contacto || null, dto.telefono || null, dto.correo || null, dto.activo ?? (id === undefined ? true : null)];
    const rows: { id: number }[] = id === undefined
      ? await this.dataSource.query(`INSERT INTO eps (eps, contacto, telefono, correo, activo)
          VALUES ($1, $2, $3, $4, $5) RETURNING id`, values)
      : await this.dataSource.query(`WITH actualizado AS (
          UPDATE eps SET eps=$1, contacto=$2, telefono=$3,
            correo=$4, activo=COALESCE($5, activo), updated_at=CURRENT_TIMESTAMP WHERE id=$6 RETURNING id
        ) SELECT id FROM actualizado`, [...values, id]);
    if (!rows.length) throw new NotFoundException('La EPS no existe.');
    return this.buscarEps(rows[0].id);
  }

  async opciones() {
    const [periodos, eps, tiposIdentificacion, generos, motivos, parentescos] = await Promise.all([
      this.dataSource.query('SELECT id, descripcion, activo, es_actual FROM m_periodos ORDER BY id DESC'),
      this.dataSource.query('SELECT id, eps AS descripcion, contacto, telefono, correo, activo FROM eps ORDER BY eps, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_tipos_identificacion ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_generos ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_motivos ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_parentescos ORDER BY descripcion, id'),
    ]);
    return { periodos, eps, tiposIdentificacion, generos, motivos, parentescos };
  }

  buscarExpedientes(q: string) {
    return this.dataSource.query(`
      SELECT e.id, estado.descripcion AS estado, e.tipo_identificacion_id,
        identificacion.abreviatura AS tipo_identificacion, e.numero_identificacion, e.lugar_expedicion_identificacion,
        e.nombre_completo, e.correo, e.telefono, to_char(e.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        e.genero_id, e.info_eps, e.acudiente_nombre_completo, e.acudiente_telefono, e.acudiente_parentesco_id,
        parentesco.descripcion AS acudiente_parentesco
      FROM expedientes e
      JOIN m_estados_expediente estado ON estado.id = e.estado_id
      JOIN m_tipos_identificacion identificacion ON identificacion.id = e.tipo_identificacion_id
      LEFT JOIN m_parentescos parentesco ON parentesco.id = e.acudiente_parentesco_id
      WHERE position(upper($1) in upper(e.numero_identificacion)) > 0
         OR position(upper($1) in upper(e.nombre_completo)) > 0
      ORDER BY e.nombre_completo, e.id LIMIT 50
    `, [q]);
  }

  listar(propietarioId?: number, expedienteId?: number) {
    return this.dataSource.query(`
      SELECT r.*, to_char(r.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        to_char(r.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
        p.descripcion AS periodo, eps.eps, t.descripcion AS tipo_identificacion,
        g.descripcion AS genero, m.descripcion AS motivo, parentesco.descripcion AS acudiente_parentesco,
        er.expediente_id, usuario.usuario AS usuario,
        estado_expediente.descripcion AS expediente_estado,
        identificacion_expediente.abreviatura AS expediente_tipo_identificacion,
        e.numero_identificacion AS expediente_numero_identificacion, e.nombre_completo AS expediente_nombre_completo
      FROM remisiones_externas r
      JOIN m_periodos p ON p.id = r.periodo_id
      JOIN eps ON eps.id = r.eps_id
      JOIN m_tipos_identificacion t ON t.id = r.tipo_identificacion_id
      LEFT JOIN m_generos g ON g.id = r.genero_id
      LEFT JOIN m_motivos m ON m.id = r.motivo_id
      LEFT JOIN m_parentescos parentesco ON parentesco.id = r.acudiente_parentesco_id
      LEFT JOIN usuarios usuario ON usuario.id = r.usuario_id
      JOIN expedientes_remisiones_externas er ON er.remisiones_externas_id = r.id
      JOIN expedientes e ON e.id = er.expediente_id
      JOIN m_estados_expediente estado_expediente ON estado_expediente.id = e.estado_id
      JOIN m_tipos_identificacion identificacion_expediente ON identificacion_expediente.id = e.tipo_identificacion_id
      WHERE ($1::integer IS NULL OR r.usuario_id = $1)
        AND ($2::integer IS NULL OR (er.expediente_id = $2 AND r.activo = TRUE))
      ORDER BY r.fecha DESC, r.id DESC
    `, [propietarioId ?? null, expedienteId ?? null]);
  }

  async buscar(id: number, propietarioId?: number) {
    const rows: object[] = await this.dataSource.query(`
      SELECT r.*, to_char(r.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        to_char(r.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento, er.expediente_id,
        parentesco.descripcion AS acudiente_parentesco,
        estado_expediente.descripcion AS expediente_estado,
        identificacion_expediente.abreviatura AS expediente_tipo_identificacion,
        e.numero_identificacion AS expediente_numero_identificacion, e.nombre_completo AS expediente_nombre_completo
      FROM remisiones_externas r JOIN expedientes_remisiones_externas er ON er.remisiones_externas_id = r.id
      LEFT JOIN m_parentescos parentesco ON parentesco.id = r.acudiente_parentesco_id
      JOIN expedientes e ON e.id = er.expediente_id
      JOIN m_estados_expediente estado_expediente ON estado_expediente.id = e.estado_id
      JOIN m_tipos_identificacion identificacion_expediente ON identificacion_expediente.id = e.tipo_identificacion_id
      WHERE r.id = $1 AND ($2::integer IS NULL OR r.usuario_id = $2)
    `, [id, propietarioId ?? null]);
    if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
    return rows[0];
  }

  async notificaciones(id: number, propietarioId?: number) {
    const rows: { id: number | null; fecha: string | null; correo: string | null; usuario: string | null }[] = await this.dataSource.query(`
      SELECT n.id, to_char(n.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, n.correo, u.usuario
      FROM remisiones_externas r
      LEFT JOIN remisiones_externas_notificaciones n ON n.remisiones_externas_id = r.id
      LEFT JOIN usuarios u ON u.id = n.usuario_id
      WHERE r.id = $1 AND ($2::integer IS NULL OR r.usuario_id = $2)
      ORDER BY n.fecha DESC, n.id DESC
    `, [id, propietarioId ?? null]);
    if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
    return rows.filter(row => row.id !== null);
  }

  async notificar(id: number, destinatario: string, usuarioId: number, propietarioId?: number) {
    let envioIniciado = false;
    let aceptado = false;
    try {
      return await this.dataSource.transaction(async manager => {
        const rows: Record<string, unknown>[] = await manager.query(`
          SELECT r.*, to_char(r.fecha, 'YYYY-MM-DD HH24:MI:SS') AS fecha,
            to_char(r.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
            to_char(r.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at,
            to_char(r.updated_at, 'YYYY-MM-DD HH24:MI:SS') AS updated_at,
            er.expediente_id, p.descripcion AS periodo, eps.eps,
            t.descripcion AS tipo_identificacion, g.descripcion AS genero,
            m.descripcion AS motivo, parentesco.descripcion AS acudiente_parentesco, u.usuario
          FROM remisiones_externas r
          JOIN expedientes_remisiones_externas er ON er.remisiones_externas_id = r.id
          JOIN m_periodos p ON p.id = r.periodo_id
          JOIN eps ON eps.id = r.eps_id
          JOIN m_tipos_identificacion t ON t.id = r.tipo_identificacion_id
          LEFT JOIN m_generos g ON g.id = r.genero_id
          LEFT JOIN m_motivos m ON m.id = r.motivo_id
          LEFT JOIN m_parentescos parentesco ON parentesco.id = r.acudiente_parentesco_id
          LEFT JOIN usuarios u ON u.id = r.usuario_id
          WHERE r.id = $1 AND ($2::integer IS NULL OR r.usuario_id = $2) FOR UPDATE OF r
        `, [id, propietarioId ?? null]);
        if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
        if (!rows[0].activo) throw new BadRequestException('No se puede notificar una remisión eliminada.');
        const plantilla = await this.correo.cargarNotificacionRemision(manager);
        if (!plantilla) throw new BadRequestException('La plantilla de notificación de remisión externa está inactiva.');
        const variables = Object.fromEntries(variablesPlantillaNotificacion('remision_externa')
          .map(campo => [campo, String(rows[0][campo] ?? '')]));
        envioIniciado = true;
        await this.correo.enviarRemision(destinatario, id, variables, plantilla);
        aceptado = true;
        await manager.query(
          'INSERT INTO remisiones_externas_notificaciones (remisiones_externas_id, correo, usuario_id) VALUES ($1, $2, $3)',
          [id, destinatario, usuarioId],
        );
        return { mensaje: 'Notificación aceptada por el servidor de correo.' };
      });
    } catch (error) {
      if (!envioIniciado) throw error;
      Logger.error(`No se pudo completar la notificación de la remisión ${id}; SMTP ${aceptado ? 'aceptó el destinatario' : 'no confirmó el resultado'}.`, RemisionesExternasUseCase.name);
      throw new ServiceUnavailableException(aceptado
        ? 'El servidor de correo aceptó el mensaje, pero no se pudo guardar el historial. No lo reenvíe sin verificar.'
        : 'No se pudo confirmar el envío del correo. Verifique con el destinatario antes de volver a intentarlo.');
    }
  }

  private async validar(manager: EntityManager, dto: RemisionExternaDto, anterior?: Record<string, unknown>) {
    for (const [campo, tabla, nombre] of referencias) {
      const id = dto[campo];
      if (id == null) continue;
      const rows: object[] = await manager.query(
        `SELECT id FROM ${tabla} WHERE id = $1 AND (activo = TRUE OR id = $2)`,
        [id, anterior?.[campo] ?? null],
      );
      if (!rows.length) throw new BadRequestException(`${nombre} no existe o está inactivo.`);
    }
  }

  private valores(dto: RemisionExternaDto) {
    return campos.map(campo => dto[campo] === '' ? null : dto[campo] ?? null);
  }

  async crear(dto: CrearRemisionExternaDto, usuarioId: number) {
    const id = await this.dataSource.transaction(async manager => {
      const expedientes: Record<string, unknown>[] = await manager.query(
        'SELECT tipo_identificacion_id, genero_id, info_eps AS eps_id, acudiente_parentesco_id FROM expedientes WHERE id = $1', [dto.expediente_id],
      );
      if (!expedientes.length) throw new BadRequestException('El expediente no existe.');
      await this.validar(manager, dto, expedientes[0]);
      const rows: { id: number }[] = await manager.query(
        `INSERT INTO remisiones_externas (${campos.join(', ')}, usuario_id) VALUES (${campos.map((_, i) => `$${i + 1}`).join(', ')}, $${campos.length + 1}) RETURNING id`,
        [...this.valores(dto), usuarioId],
      );
      await manager.query('INSERT INTO expedientes_remisiones_externas (expediente_id, remisiones_externas_id) VALUES ($1, $2)', [dto.expediente_id, rows[0].id]);
      return rows[0].id;
    });
    return this.buscar(id);
  }

  async actualizar(id: number, dto: RemisionExternaDto, propietarioId?: number) {
    await this.dataSource.transaction(async manager => {
      const rows: Record<string, unknown>[] = await manager.query(
        'SELECT * FROM remisiones_externas WHERE id = $1 AND ($2::integer IS NULL OR usuario_id = $2) FOR UPDATE',
        [id, propietarioId ?? null],
      );
      if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
      if (!rows[0].activo) throw new BadRequestException('No se puede modificar una remisión inactiva.');
      await this.validar(manager, dto, rows[0]);
      await manager.query(
        `UPDATE remisiones_externas SET ${campos.map((campo, i) => `${campo} = $${i + 2}`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [id, ...this.valores(dto)],
      );
    });
    return this.buscar(id, propietarioId);
  }

  async eliminar(id: number, propietarioId?: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const rows: { activo: boolean }[] = await manager.query(
        'SELECT activo FROM remisiones_externas WHERE id = $1 AND ($2::integer IS NULL OR usuario_id = $2) FOR UPDATE',
        [id, propietarioId ?? null],
      );
      if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
      if (!rows[0].activo) throw new BadRequestException('La remisión externa ya está eliminada.');
      await manager.query('UPDATE remisiones_externas SET activo = FALSE, updated_at = CURRENT_TIMESTAMP WHERE id = $1', [id]);
    });
  }
}
