import { ForbiddenException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { SolicitudesAsesoriaUseCase } from './solicitudes-asesoria.use-case';
import { SolicitudesCitasUseCase } from './solicitudes-citas.use-case';
import { ExpedientesCitasUseCase } from './expedientes-citas.use-case';
import { ExpedientesUseCase } from './expedientes.use-case';
import { consultarRespuestasPrueba, consultarResultadoPrueba, desactivarPruebaSolicitud, listarPruebasRealizadas } from './resultados-pruebas';
import { consultarPruebaSolicitud, guardarTestSolicitud, listarOpcionesTestSolicitud, RespuestaPrueba } from './prueba-solicitud';
import { enviarInvitacionTest } from './invitacion-test';
import { CorreoService } from '../infrastructure/mail/correo.service';

@Injectable()
export class ProfesionalActualUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly solicitudes: SolicitudesAsesoriaUseCase,
    private readonly citas: SolicitudesCitasUseCase,
    private readonly citasExpediente: ExpedientesCitasUseCase,
    private readonly correo: CorreoService,
    private readonly expedientes: ExpedientesUseCase,
  ) {}

  async exigirProfesional(usuarioId: number, manager = this.dataSource.manager): Promise<void> {
    if (!await manager.getRepository(ProfesionalEntity).existsBy({ usuario_id: usuarioId, activo: true })) {
      throw new ForbiddenException('Su usuario no tiene un profesional activo asociado.');
    }
  }

  async listarSolicitudes(usuarioId: number) {
    await this.exigirProfesional(usuarioId);
    return this.solicitudes.listarProfesional(usuarioId);
  }

  async listarExpedientes(usuarioId: number) {
    await this.exigirProfesional(usuarioId);
    return this.expedientes.listar(usuarioId);
  }

  private consultarTestPropio<T>(usuarioId: number, solicitudId: number, consultar: (manager: EntityManager) => Promise<T>,
    aislamiento: 'REPEATABLE READ' | 'READ COMMITTED' = 'REPEATABLE READ'): Promise<T> {
    return this.dataSource.transaction(aislamiento, async manager => {
      await this.exigirProfesional(usuarioId, manager);
      const [solicitud]: { existe: boolean }[] = await manager.query(`
        SELECT EXISTS (
          SELECT 1 FROM solicitudes_asesorias solicitud
          JOIN profesionales profesional ON profesional.id = solicitud.profesional_id
          WHERE solicitud.id = $1 AND solicitud.activo = TRUE
            AND profesional.usuario_id = $2 AND profesional.activo = TRUE
        ) AS existe
      `, [solicitudId, usuarioId]);
      if (!solicitud.existe) throw new RecursoNoEncontradoError('Solicitud asignada no encontrada.');
      return consultar(manager);
    });
  }

  pruebasSolicitud(usuarioId: number, solicitudId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => listarPruebasRealizadas(manager, solicitudId));
  }

  opcionesTestSolicitud(usuarioId: number, solicitudId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => listarOpcionesTestSolicitud(manager, solicitudId));
  }

  pruebaParaSolicitud(usuarioId: number, solicitudId: number, pruebaId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => consultarPruebaSolicitud(manager, pruebaId));
  }

  guardarTestSolicitud(usuarioId: number, solicitudId: number, pruebaId: number, respuestas: RespuestaPrueba[]) {
    return this.consultarTestPropio(usuarioId, solicitudId, async manager => ({
      id: await guardarTestSolicitud(manager, solicitudId, pruebaId, respuestas, usuarioId, true),
    }), 'READ COMMITTED');
  }

  enviarTestSolicitud(usuarioId: number, solicitudId: number, pruebaId: number, correo: string, origen: string | undefined) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager =>
      enviarInvitacionTest(manager, this.correo, solicitudId, pruebaId, usuarioId, correo, origen, true), 'READ COMMITTED');
  }

  resultadoSolicitud(usuarioId: number, solicitudId: number, respuestaId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => consultarResultadoPrueba(manager, solicitudId, respuestaId));
  }

  respuestasSolicitud(usuarioId: number, solicitudId: number, respuestaId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => consultarRespuestasPrueba(manager, solicitudId, respuestaId));
  }

  eliminarTestSolicitud(usuarioId: number, solicitudId: number, respuestaId: number) {
    return this.consultarTestPropio(usuarioId, solicitudId, manager => desactivarPruebaSolicitud(manager, solicitudId, respuestaId));
  }

  async listarCitas(usuarioId: number) {
    await this.exigirProfesional(usuarioId);
    const [solicitudes, expedientes]: [{ id: number; fecha_inicio: string }[], { fecha_inicio: string }[]] = await Promise.all([
      this.citas.listarProfesional(usuarioId), this.citasExpediente.listarProfesional(usuarioId),
    ]);
    return [
      ...solicitudes.map(cita => ({ ...cita, origen: 'solicitud', clave: `solicitud-${cita.id}` })),
      ...expedientes,
    ].sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio));
  }
}
