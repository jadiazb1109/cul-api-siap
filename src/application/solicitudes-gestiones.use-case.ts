import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ResultadoGestionEntity, TipoContactoEntity, TipoGestionEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { PeriodoEntity } from '../infrastructure/db/entities/periodo.entity';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { SolicitudGestionEntity } from '../infrastructure/db/entities/solicitud-gestion.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CrearSolicitudGestionDto } from '../routes/dto/solicitud-gestion.dto';
import { SolicitudesCitasUseCase } from './solicitudes-citas.use-case';
import { CatalogosGestionUseCase } from './catalogos-gestion.use-case';
import { NotificacionCitaService } from './notificacion-cita.service';

@Injectable()
export class SolicitudesGestionesUseCase {
  constructor(private readonly dataSource: DataSource, private readonly citas: SolicitudesCitasUseCase, private readonly catalogos: CatalogosGestionUseCase, private readonly notificacion: NotificacionCitaService) {}

  async opciones() {
    return this.catalogos.opcionesGestion();
  }

  async periodoActual() {
    const periodo = await this.dataSource.getRepository(PeriodoEntity).findOne({
      select: { id: true, descripcion: true },
      where: { es_actual: true, activo: true },
    });
    return { periodo };
  }

  async listar(solicitudId: number) {
    if (!await this.dataSource.getRepository(SolicitudAsesoriaEntity).existsBy({ id: solicitudId })) {
      throw new NotFoundException('La solicitud no existe.');
    }
    return this.dataSource.getRepository(SolicitudGestionEntity).createQueryBuilder('gestion')
      .innerJoin('solicitudes_gestiones', 'vinculo', 'vinculo.gestion_id = gestion.id')
      .innerJoin(TipoGestionEntity, 'tipo', 'tipo.id = gestion.tipo_id')
      .innerJoin(TipoContactoEntity, 'contacto', 'contacto.id = gestion.tipo_contacto_id')
      .innerJoin(ResultadoGestionEntity, 'resultado', 'resultado.id = gestion.resultado_id')
      .innerJoin(UsuarioEntity, 'usuario', 'usuario.id = gestion.usuario_id')
      .leftJoin(PeriodoEntity, 'periodo', 'periodo.id = gestion.periodo_id')
      .leftJoin('citas', 'cita', `cita.id = gestion.cita_id AND EXISTS
        (SELECT 1 FROM solicitudes_gestiones origen WHERE origen.gestion_id = cita.gestion_id AND origen.solicitud_id = vinculo.solicitud_id)`)
      .leftJoin('m_prioridades', 'cita_prioridad', 'cita_prioridad.id = cita.prioridad_id')
      .leftJoin('m_estados_cita', 'cita_estado', 'cita_estado.id = cita.estado_id')
      .leftJoin('profesionales', 'cita_profesional', 'cita_profesional.id = cita.profesional_id')
      .leftJoin('usuarios', 'cita_usuario', 'cita_usuario.id = cita_profesional.usuario_id')
      .leftJoin('usuarios', 'cita_registro_usuario', 'cita_registro_usuario.id = cita.usuario_id')
      .leftJoin('m_cargos', 'cita_cargo', 'cita_cargo.id = cita_profesional.cargo_id')
      .select('gestion.id', 'id')
      .addSelect(`to_char(gestion.created_at, 'YYYY-MM-DD"T"HH24:MI:SS')`, 'created_at')
      .addSelect(`to_char(gestion.fecha, 'YYYY-MM-DD"T"HH24:MI:SS')`, 'fecha')
      .addSelect('gestion.periodo_id', 'periodo_id')
      .addSelect('periodo.descripcion', 'periodo')
      .addSelect('gestion.tipo_id', 'tipo_id')
      .addSelect('gestion.tipo_contacto_id', 'tipo_contacto_id')
      .addSelect('gestion.resultado_id', 'resultado_id')
      .addSelect('tipo.descripcion', 'tipo')
      .addSelect('contacto.descripcion', 'tipo_contacto')
      .addSelect('resultado.descripcion', 'resultado')
      .addSelect('gestion.medio', 'medio')
      .addSelect('gestion.agendo_cita', 'agendo_cita')
      .addSelect('cita.id', 'cita_id')
      .addSelect('cita.gestion_id = gestion.id', 'cita_es_origen')
      .addSelect(`to_char(cita.fecha, 'YYYY-MM-DD"T"HH24:MI:SS')`, 'cita_fecha')
      .addSelect('cita.activo', 'cita_activa')
      .addSelect('cita.prioridad_id', 'cita_prioridad_id')
      .addSelect('cita_prioridad.descripcion', 'cita_prioridad')
      .addSelect(`to_char(cita.fecha_inicio, 'YYYY-MM-DD"T"HH24:MI:SS')`, 'cita_fecha_inicio')
      .addSelect(`to_char(cita.fecha_fin, 'YYYY-MM-DD"T"HH24:MI:SS')`, 'cita_fecha_fin')
      .addSelect('cita.profesional_id', 'cita_profesional_id')
      .addSelect(`cita_cargo.descripcion || ' - ' || cita_usuario.nombre`, 'cita_profesional')
      .addSelect('cita.estado_id', 'cita_estado_id')
      .addSelect('cita_estado.descripcion', 'cita_estado')
      .addSelect('cita.observaciones', 'cita_observaciones')
      .addSelect('cita.reprogramada', 'cita_reprogramada')
      .addSelect('cita_registro_usuario.usuario', 'cita_usuario')
      .addSelect('gestion.gestion', 'gestion')
      .addSelect('gestion.activo', 'activo')
      .addSelect('usuario.usuario', 'usuario')
      .where('vinculo.solicitud_id = :solicitudId', { solicitudId })
      .orderBy('gestion.fecha', 'DESC')
      .addOrderBy('gestion.id', 'DESC')
      .getRawMany();
  }

  async crear(solicitudId: number, datos: CrearSolicitudGestionDto, usuarioId: number) {
    if (!!datos.agendo_cita !== !!datos.cita) {
      throw new BadRequestException('Debe proporcionar los datos de la cita solo cuando se agenda una cita.');
    }
    if (datos.cita && datos.activo === false) throw new BadRequestException('No se puede registrar una cita en una gestión inactiva.');
    const { notificacion, ...resultado } = await this.dataSource.transaction(async manager => {
      if (!await manager.existsBy(SolicitudAsesoriaEntity, { id: solicitudId })) {
        throw new NotFoundException('La solicitud no existe.');
      }
      const periodo = await manager.findOne(PeriodoEntity, {
        where: { es_actual: true, activo: true },
        lock: { mode: 'pessimistic_read' },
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
      const registros: { id: number }[] = await manager.query(`
        INSERT INTO gestiones
          (tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id, periodo_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `, [datos.tipo_id, datos.tipo_contacto_id, datos.resultado_id, datos.medio || null,
        datos.agendo_cita ?? false, datos.gestion, datos.activo ?? true, usuarioId, periodo.id]);
      await manager.query('INSERT INTO solicitudes_gestiones (solicitud_id, gestion_id) VALUES ($1, $2)', [solicitudId, registros[0].id]);
      const citaId = datos.cita ? await this.citas.crear(manager, solicitudId, registros[0].id, periodo.id, datos.cita, usuarioId) : null;
      return { id: registros[0].id, periodo: { id: periodo.id, descripcion: periodo.descripcion },
        notificacion: citaId ? await this.notificacion.preparar(manager, citaId, 'creada') : null };
    });
    return { ...resultado, correo_cita: notificacion ? await this.notificacion.enviar(notificacion) : null };
  }

  async eliminar(solicitudId: number, gestionId: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const gestiones: { id: number; activo: boolean }[] = await manager.query(`
        SELECT gestion.id, gestion.activo FROM gestiones gestion
        JOIN solicitudes_gestiones vinculo ON vinculo.gestion_id = gestion.id
        WHERE gestion.id = $1 AND vinculo.solicitud_id = $2 FOR UPDATE OF gestion
      `, [gestionId, solicitudId]);
      const gestion = gestiones[0];
      if (!gestion) throw new NotFoundException('La gestión no existe en esta solicitud.');
      if (!gestion.activo) throw new BadRequestException('La gestión ya está desactivada.');
      await manager.query('UPDATE citas SET activo = FALSE WHERE gestion_id = $1 AND activo = TRUE', [gestionId]);
      await manager.update(SolicitudGestionEntity, { id: gestionId }, { activo: false });
    });
  }
}
