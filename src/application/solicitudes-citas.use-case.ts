import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { EstadoCitaEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { PrioridadEntity } from '../infrastructure/db/entities/prioridad.entity';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { ActualizarCitaDto, DatosCitaDto, DisponibilidadCitaDto } from '../routes/dto/solicitud-cita.dto';

@Injectable()
export class SolicitudesCitasUseCase {
  constructor(private readonly dataSource: DataSource) {}

  private validarHorario(inicio: string, fin: string): void {
    if (fin <= inicio) throw new BadRequestException('La fecha final debe ser posterior a la fecha inicial.');
  }

  private async validarDatos(manager: EntityManager, datos: DatosCitaDto, actual?: { prioridad_id: number; profesional_id: number; id_estado: number }): Promise<void> {
    this.validarHorario(datos.fecha_inicio, datos.fecha_fin);
    const [prioridad, profesional, estado] = await Promise.all([
      manager.existsBy(PrioridadEntity, { id: datos.prioridad_id, activo: true }),
      manager.existsBy(ProfesionalEntity, { id: datos.profesional_id, activo: true }),
      manager.existsBy(EstadoCitaEntity, { id: datos.id_estado, activo: true }),
    ]);
    if (!prioridad && datos.prioridad_id !== actual?.prioridad_id) throw new BadRequestException('La prioridad no existe o está inactiva.');
    if (!profesional && datos.profesional_id !== actual?.profesional_id) throw new BadRequestException('El profesional no existe o está inactivo.');
    if (!estado && datos.id_estado !== actual?.id_estado) throw new BadRequestException('El estado de cita no existe o está inactivo.');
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

  async disponibilidad(datos: DisponibilidadCitaDto): Promise<{ disponible: boolean }> {
    this.validarHorario(datos.fecha_inicio, datos.fecha_fin);
    if (!await this.dataSource.getRepository(ProfesionalEntity).existsBy({ id: datos.profesional_id, activo: true })) {
      throw new BadRequestException('El profesional no existe o está inactivo.');
    }
    const filas: { existe: boolean }[] = await this.dataSource.query(`
      SELECT EXISTS (
        SELECT 1 FROM solicitudes_citas WHERE activo = TRUE AND profesional_id = $1
        AND fecha_inicio < $3::timestamp AND fecha_fin > $2::timestamp
      ) AS existe
    `, [datos.profesional_id, datos.fecha_inicio, datos.fecha_fin]);
    return { disponible: !filas[0].existe };
  }

  async buscar(id: number) {
    const filas: object[] = await this.dataSource.query(`
      SELECT id, to_char(fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha, periodo_id, prioridad_id, gestion_id,
        to_char(fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin,
        profesional_id, id_estado, reprogramada, observaciones, activo, id_usuario
      FROM solicitudes_citas WHERE id = $1
    `, [id]);
    if (!filas.length) throw new NotFoundException('La cita no existe.');
    return filas[0];
  }

  async crear(manager: EntityManager, gestionId: number, periodoId: number, datos: DatosCitaDto, usuarioId: number): Promise<number> {
    await this.validarDatos(manager, datos);
    const filas: { id: number }[] = await manager.query(`
      INSERT INTO solicitudes_citas (periodo_id, prioridad_id, gestion_id, fecha_inicio, fecha_fin, profesional_id, id_estado, observaciones, id_usuario)
      VALUES ($1, $2, $3, $4::timestamp, $5::timestamp, $6, $7, $8, $9) RETURNING id
    `, [periodoId, datos.prioridad_id, gestionId, datos.fecha_inicio, datos.fecha_fin, datos.profesional_id, datos.id_estado, datos.observaciones, usuarioId]);
    const id = filas[0].id;
    await manager.query(`
      INSERT INTO solicitudes_citas_estados (cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
      VALUES ($1, $2, $3, $4::timestamp, $5::timestamp)
    `, [id, datos.id_estado, usuarioId, datos.fecha_inicio, datos.fecha_fin]);
    await manager.query('UPDATE solicitudes_gestiones SET cita_id = $1 WHERE id = $2', [id, gestionId]);
    return id;
  }

  async actualizar(id: number, datos: ActualizarCitaDto, usuarioId: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const filas: { prioridad_id: number; profesional_id: number; id_estado: number; fecha_inicio: string; fecha_fin: string; activo: boolean }[] = await manager.query(`
        SELECT prioridad_id, profesional_id, id_estado, to_char(fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
          to_char(fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin, activo
        FROM solicitudes_citas WHERE id = $1 FOR UPDATE
      `, [id]);
      const cita = filas[0];
      if (!cita) throw new NotFoundException('La cita no existe.');
      if (!cita.activo) throw new BadRequestException('La cita está desactivada.');
      await this.validarDatos(manager, datos, cita);
      const cambioHorario = cita.fecha_inicio !== datos.fecha_inicio || cita.fecha_fin !== datos.fecha_fin;
      if (cambioHorario && !datos.reprogramada) throw new BadRequestException('Para cambiar el horario debe indicar que la cita está reprogramada.');
      await manager.query(`
        UPDATE solicitudes_citas SET prioridad_id = $2, fecha_inicio = $3::timestamp, fecha_fin = $4::timestamp,
          profesional_id = $5, id_estado = $6, reprogramada = $7, observaciones = $8
        WHERE id = $1
      `, [id, datos.prioridad_id, datos.fecha_inicio, datos.fecha_fin, datos.profesional_id, datos.id_estado, datos.reprogramada, datos.observaciones]);
      if (cambioHorario || cita.id_estado !== datos.id_estado) {
        await manager.query(`
          INSERT INTO solicitudes_citas_estados (cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
          VALUES ($1, $2, $3, $4::timestamp, $5::timestamp)
        `, [id, datos.id_estado, usuarioId, datos.fecha_inicio, datos.fecha_fin]);
      }
    });
  }

  async historial(id: number) {
    const existe: { existe: boolean }[] = await this.dataSource.query('SELECT EXISTS(SELECT 1 FROM solicitudes_citas WHERE id = $1) AS existe', [id]);
    if (!existe[0].existe) throw new NotFoundException('La cita no existe.');
    return this.dataSource.query(`
      SELECT historial.id, to_char(historial.fecha, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha,
        historial.estado_id, estado.descripcion AS estado, usuario.usuario,
        to_char(historial.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_inicio,
        to_char(historial.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS') AS fecha_fin
      FROM solicitudes_citas_estados historial
      JOIN m_estados_cita estado ON estado.id = historial.estado_id
      JOIN usuarios usuario ON usuario.id = historial.usuario_id
      WHERE historial.cita_id = $1 ORDER BY historial.fecha, historial.id
    `, [id]);
  }
}
