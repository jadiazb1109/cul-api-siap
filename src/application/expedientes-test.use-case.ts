import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { CorreoService } from '../infrastructure/mail/correo.service';
import { enviarInvitacionTest } from './invitacion-test';
import { consultarPruebaSolicitud, guardarTestSolicitud, listarOpcionesTestSolicitud, RespuestaPrueba } from './prueba-solicitud';
import { consultarRespuestasPrueba, consultarResultadoPrueba, desactivarPruebaSolicitud, listarPruebasRealizadas } from './resultados-pruebas';

@Injectable()
export class ExpedientesTestUseCase {
  constructor(private readonly dataSource: DataSource, private readonly correo: CorreoService) {}

  private ejecutar<T>(id: number, usuarioId: number, profesional: boolean, operacion: (manager: EntityManager) => Promise<T>): Promise<T> {
    return this.dataSource.transaction(async manager => {
      const [expediente]: { id: number }[] = await manager.query(`
        SELECT e.id FROM expedientes e
        JOIN profesionales p ON p.id = e.profesional_id
        WHERE e.id = $1 AND ($2::boolean = FALSE OR (p.usuario_id = $3 AND p.activo = TRUE))
        FOR UPDATE OF e
      `, [id, profesional, usuarioId]);
      if (!expediente) throw new RecursoNoEncontradoError('Expediente no encontrado o no asignado.');
      if (profesional) {
        const [asignado]: { id: number }[] = await manager.query(`
          SELECT p.id FROM profesionales p JOIN expedientes e ON e.profesional_id = p.id
          WHERE e.id = $1 AND p.usuario_id = $2 AND p.activo = TRUE FOR SHARE OF p
        `, [id, usuarioId]);
        if (!asignado) throw new RecursoNoEncontradoError('Expediente asignado no encontrado.');
      }
      return operacion(manager);
    });
  }

  listar(id: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => listarPruebasRealizadas(manager, id, 'expediente'));
  }

  opciones(id: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => listarOpcionesTestSolicitud(manager, id, 'expediente'));
  }

  detalle(id: number, pruebaId: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => consultarPruebaSolicitud(manager, pruebaId));
  }

  guardar(id: number, pruebaId: number, respuestas: RespuestaPrueba[], usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, async manager => ({
      id: await guardarTestSolicitud(manager, id, pruebaId, respuestas, usuarioId, profesional, 'expediente'),
    }));
  }

  enviar(id: number, pruebaId: number, destinatario: string, origen: string | undefined, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager =>
      enviarInvitacionTest(manager, this.correo, id, pruebaId, usuarioId, destinatario, origen, profesional, 'expediente'));
  }

  resultado(id: number, respuestaId: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => consultarResultadoPrueba(manager, id, respuestaId, 'expediente'));
  }

  respuestas(id: number, respuestaId: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => consultarRespuestasPrueba(manager, id, respuestaId, 'expediente'));
  }

  eliminar(id: number, respuestaId: number, usuarioId: number, profesional: boolean) {
    return this.ejecutar(id, usuarioId, profesional, manager => desactivarPruebaSolicitud(manager, id, respuestaId, 'expediente'));
  }
}
