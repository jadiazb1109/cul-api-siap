import { MigrationInterface, QueryRunner } from 'typeorm';
import { crearCorreoSolicitudAsesoria } from '../../mail/solicitud-asesoria.template';
import { crearCorreoTestPendiente } from '../../mail/test-pendiente.template';

export class NotificacionesCorreosIniciales1807000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE notificaciones ADD COLUMN codigo VARCHAR(80) UNIQUE');
    const solicitud = { id: '{{id}}', tipo: '{{tipo}}', poblacion: '{{poblacion}}', nombre: '{{nombre}}' };
    const iniciales = [
      ['solicitud_remision', 'SOLICITUD CREADA POR REMISIÓN', crearCorreoSolicitudAsesoria({ ...solicitud, esRemision: true }).html],
      ['solicitud_voluntaria', 'SOLICITUD CREADA VOLUNTARIAMENTE', crearCorreoSolicitudAsesoria({ ...solicitud, esRemision: false }).html],
      ['test_pendiente', 'TEST PENDIENTE POR RESPONDER', crearCorreoTestPendiente('{{solicitante}}', '{{prueba}}', '{{enlace}}').html],
    ];
    for (const [codigo, descripcion, plantilla] of iniciales) {
      await queryRunner.query(
        'INSERT INTO notificaciones (pagina_id, codigo, descripcion, plantilla) VALUES (11, $1, $2, $3)',
        [codigo, descripcion, plantilla],
      );
    }
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la configuración de notificaciones.');
  }
}
