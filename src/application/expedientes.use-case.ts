import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { GuardarExpedienteDto } from '../routes/dto/expediente.dto';

const campos = [
  'periodo_id', 'estado_id', 'profesional_id', 'tipo_identificacion_id', 'numero_identificacion',
  'lugar_expedicion_identificacion', 'nombre_completo', 'fecha_nacimiento', 'estado_civil_id',
  'genero_id', 'programa_id', 'semestre', 'correo', 'telefono', 'direccion', 'info_conquien_vive',
  'info_cuantos_hijos', 'info_familia_cambios_factor', 'info_familia_dinamica', 'info_seguridad_medica',
  'info_sisben', 'info_eps', 'info_diagnostico', 'info_tratamiento',
  'acudiente_nombre_completo', 'acudiente_telefono', 'acudiente_parentesco_id',
  'acudiente_tipo_identificacion_id', 'acudiente_numero_identificacion', 'acudiente_correo', 'acudiente_direccion',
] as const;

const referencias = [
  ['periodo_id', 'm_periodos', 'El período'],
  ['estado_id', 'm_estados_expediente', 'El estado'],
  ['profesional_id', 'profesionales', 'El profesional'],
  ['tipo_identificacion_id', 'm_tipos_identificacion', 'El tipo de identificación'],
  ['estado_civil_id', 'm_estados_civil', 'El estado civil'],
  ['genero_id', 'm_generos', 'El género'],
  ['programa_id', 'm_programas', 'El programa'],
  ['acudiente_parentesco_id', 'm_parentescos', 'El parentesco'],
  ['acudiente_tipo_identificacion_id', 'm_tipos_identificacion', 'El tipo de identificación del acudiente'],
  ['info_eps', 'eps', 'La EPS'],
] as const;

@Injectable()
export class ExpedientesUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async opciones() {
    const [periodos, estados, profesionales, tiposIdentificacion, estadosCivil, generos, programas, parentescos, eps] = await Promise.all([
      this.dataSource.query('SELECT id, descripcion, activo, es_actual FROM m_periodos ORDER BY id DESC'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_estados_expediente ORDER BY descripcion, id'),
      this.dataSource.query(`
        SELECT p.id, c.descripcion || ' - ' || u.nombre AS descripcion, p.activo
        FROM profesionales p JOIN usuarios u ON u.id = p.usuario_id JOIN m_cargos c ON c.id = p.cargo_id
        ORDER BY u.nombre, p.id
      `),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_tipos_identificacion ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_estados_civil ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_generos ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_programas ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, descripcion, activo FROM m_parentescos ORDER BY descripcion, id'),
      this.dataSource.query('SELECT id, eps AS descripcion, activo FROM eps ORDER BY eps, id'),
    ]);
    return { periodos, estados, profesionales, tiposIdentificacion, estadosCivil, generos, programas, parentescos, eps };
  }

  listar(usuarioProfesionalId: number | null = null) {
    return this.dataSource.query(`
      SELECT e.id, to_char(e.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        e.periodo_id, periodo.descripcion AS periodo, e.estado_id, estado.descripcion AS estado,
        e.profesional_id, cargo.descripcion || ' - ' || profesional_usuario.nombre AS profesional,
        profesional_usuario.nombre AS profesional_nombre,
        e.tipo_identificacion_id, identificacion.descripcion AS tipo_identificacion,
        e.numero_identificacion, e.nombre_completo, programa.descripcion AS programa,
        e.usuario_id, creador.usuario AS usuario
      FROM expedientes e
      JOIN m_periodos periodo ON periodo.id = e.periodo_id
      JOIN m_estados_expediente estado ON estado.id = e.estado_id
      JOIN profesionales profesional ON profesional.id = e.profesional_id
      JOIN usuarios profesional_usuario ON profesional_usuario.id = profesional.usuario_id
      JOIN usuarios creador ON creador.id = e.usuario_id
      JOIN m_cargos cargo ON cargo.id = profesional.cargo_id
      JOIN m_tipos_identificacion identificacion ON identificacion.id = e.tipo_identificacion_id
      LEFT JOIN m_programas programa ON programa.id = e.programa_id
      WHERE ($1::integer IS NULL OR (profesional.usuario_id = $1 AND profesional.activo = TRUE))
      ORDER BY e.fecha DESC, e.id DESC
    `, [usuarioProfesionalId]);
  }

  async buscar(id: number) {
    const filas: object[] = await this.dataSource.query(`
      SELECT e.*, to_char(e.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        to_char(e.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento
      FROM expedientes e WHERE e.id = $1
    `, [id]);
    if (!filas.length) throw new NotFoundException('El expediente no existe.');
    return filas[0];
  }

  async historial(id: number) {
    const existe: { existe: boolean }[] = await this.dataSource.query(
      'SELECT EXISTS (SELECT 1 FROM expedientes WHERE id = $1) AS existe', [id],
    );
    if (!existe[0].existe) throw new NotFoundException('El expediente no existe.');
    return this.dataSource.query(`
      SELECT h.id, to_char(h.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        h.estado_id, estado.descripcion AS estado, usuario.usuario
      FROM expedientes_estados h JOIN m_estados_expediente estado ON estado.id = h.estado_id
      JOIN usuarios usuario ON usuario.id = h.usuario_id
      WHERE h.expediente_id = $1 ORDER BY h.fecha, h.id
    `, [id]);
  }

  private async validarReferencias(manager: EntityManager, datos: GuardarExpedienteDto, anterior?: GuardarExpedienteDto) {
    for (const [campo, tabla, etiqueta] of referencias) {
      const id = datos[campo];
      if (id == null) continue;
      const filas: { id: number }[] = await manager.query(
        `SELECT id FROM ${tabla} WHERE id = $1 AND (activo = TRUE OR id = $2)`,
        [id, anterior?.[campo] ?? null],
      );
      if (!filas.length) throw new BadRequestException(`${etiqueta} no existe o está ${campo === 'info_eps' ? 'inactiva' : 'inactivo'}.`);
    }
  }

  private valores(datos: GuardarExpedienteDto, anterior?: GuardarExpedienteDto): (string | number | boolean | null)[] {
    return campos.map(campo => {
      if ((campo === 'acudiente_nombre_completo' || campo === 'acudiente_telefono' || campo === 'acudiente_parentesco_id' || campo === 'info_eps'
          || campo === 'acudiente_tipo_identificacion_id' || campo === 'acudiente_numero_identificacion' || campo === 'acudiente_correo' || campo === 'acudiente_direccion')
          && datos[campo] === undefined) return anterior?.[campo] ?? null;
      return datos[campo] ?? null;
    });
  }

  async crear(datos: GuardarExpedienteDto, usuarioId: number) {
    return this.dataSource.transaction(manager => this.crearEnTransaccion(manager, datos, usuarioId));
  }

  async crearEnTransaccion(manager: EntityManager, datos: GuardarExpedienteDto, usuarioId: number) {
    try {
      await this.validarReferencias(manager, datos);
      const parametros = this.valores(datos);
      const insertados: { id: number }[] = await manager.query(
        `INSERT INTO expedientes (${campos.join(', ')}, usuario_id)
         VALUES (${campos.map((_, i) => `$${i + 1}`).join(', ')}, $${campos.length + 1}) RETURNING id`,
        [...parametros, usuarioId],
      );
      const id = insertados[0].id;
      await manager.query('INSERT INTO expedientes_estados (expediente_id, estado_id, usuario_id) VALUES ($1, $2, $3)', [id, datos.estado_id, usuarioId]);
      return { id };
    } catch (error) {
      this.traducirDuplicado(error);
    }
  }

  async actualizar(id: number, datos: GuardarExpedienteDto, usuarioId: number) {
    try {
      await this.dataSource.transaction(async manager => {
        const filas: GuardarExpedienteDto[] = await manager.query('SELECT * FROM expedientes WHERE id = $1 FOR UPDATE', [id]);
        if (!filas.length) throw new NotFoundException('El expediente no existe.');
        await this.validarReferencias(manager, datos, filas[0]);
        await manager.query(
          `UPDATE expedientes SET ${campos.map((campo, i) => `${campo} = $${i + 2}`).join(', ')} WHERE id = $1`,
          [id, ...this.valores(datos, filas[0])],
        );
        if (filas[0].estado_id !== datos.estado_id) {
          await manager.query('INSERT INTO expedientes_estados (expediente_id, estado_id, usuario_id) VALUES ($1, $2, $3)', [id, datos.estado_id, usuarioId]);
        }
      });
      return { id };
    } catch (error) {
      this.traducirDuplicado(error);
    }
  }

  private traducirDuplicado(error: unknown): never {
    if (error instanceof QueryFailedError &&
        (error.driverError as { code?: string; constraint?: string }).code === '23505' &&
        (error.driverError as { constraint?: string }).constraint === 'uq_expedientes_identificacion') {
      throw new ConflictException('Ya existe un expediente con ese tipo y número de identificación.');
    }
    throw error;
  }
}
