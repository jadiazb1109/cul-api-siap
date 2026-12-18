import { MigrationInterface, QueryRunner } from 'typeorm';

export class EstadoTestEnRespuesta1801000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      LOCK TABLE psi_respuestas_pruebas, solicitudes_psi_respuestas_pruebas IN ACCESS EXCLUSIVE MODE
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT registro.id
          FROM psi_respuestas_pruebas registro
          LEFT JOIN solicitudes_psi_respuestas_pruebas enlace ON enlace.respuesta_id = registro.id
          GROUP BY registro.id
          HAVING COUNT(enlace.id) = 0 OR BOOL_AND(enlace.activo) IS DISTINCT FROM BOOL_OR(enlace.activo)
        ) THEN
          RAISE EXCEPTION 'No se puede determinar el estado de todas las respuestas de test.';
        END IF;
      END $$
    `);
    await queryRunner.query('ALTER TABLE psi_respuestas_pruebas ADD COLUMN activo BOOLEAN NOT NULL DEFAULT TRUE');
    await queryRunner.query(`
      UPDATE psi_respuestas_pruebas registro SET activo = estado.activo
      FROM (
        SELECT respuesta_id, BOOL_AND(activo) AS activo
        FROM solicitudes_psi_respuestas_pruebas GROUP BY respuesta_id
      ) estado
      WHERE estado.respuesta_id = registro.id
    `);
    await queryRunner.query('ALTER TABLE solicitudes_psi_respuestas_pruebas DROP COLUMN activo');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder el estado de las respuestas.');
  }
}
