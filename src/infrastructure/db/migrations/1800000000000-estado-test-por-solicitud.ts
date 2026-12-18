import { MigrationInterface, QueryRunner } from 'typeorm';

export class EstadoTestPorSolicitud1800000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      LOCK TABLE psi_respuestas_pruebas, solicitudes_psi_respuestas_pruebas,
        psi_invitaciones_pruebas IN ACCESS EXCLUSIVE MODE
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM psi_invitaciones_pruebas invitacion
          LEFT JOIN solicitudes_psi_respuestas_pruebas enlace ON enlace.respuesta_id = invitacion.respuesta_id
          GROUP BY invitacion.id
          HAVING COUNT(enlace.id) <> 1
        ) THEN
          RAISE EXCEPTION 'No se puede identificar el vínculo de todas las invitaciones de test.';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      ALTER TABLE psi_invitaciones_pruebas
      ADD COLUMN solicitud_respuesta_id INTEGER REFERENCES solicitudes_psi_respuestas_pruebas(id)
    `);
    await queryRunner.query(`
      UPDATE psi_invitaciones_pruebas invitacion
      SET solicitud_respuesta_id = enlace.id
      FROM solicitudes_psi_respuestas_pruebas enlace
      WHERE enlace.respuesta_id = invitacion.respuesta_id
    `);
    await queryRunner.query(`
      ALTER TABLE psi_invitaciones_pruebas ALTER COLUMN solicitud_respuesta_id SET NOT NULL
    `);
    await queryRunner.query(`
      UPDATE solicitudes_psi_respuestas_pruebas enlace SET activo = FALSE
      FROM psi_respuestas_pruebas registro
      WHERE enlace.respuesta_id = registro.id AND registro.activo = FALSE AND enlace.activo = TRUE
    `);
    await queryRunner.query('ALTER TABLE psi_respuestas_pruebas DROP COLUMN activo');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder el estado por solicitud.');
  }
}
