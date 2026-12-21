import { MigrationInterface, QueryRunner } from 'typeorm';

export class TestExpedientes1825000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE expedientes_psi_respuestas_pruebas (
        id SERIAL PRIMARY KEY,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        respuesta_id INTEGER NOT NULL UNIQUE REFERENCES psi_respuestas_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        UNIQUE (expediente_id, respuesta_id),
        UNIQUE (id, respuesta_id)
      );
      CREATE INDEX idx_expedientes_psi_respuestas_expediente
        ON expedientes_psi_respuestas_pruebas(expediente_id);
      ALTER TABLE solicitudes_psi_respuestas_pruebas ADD CONSTRAINT uq_solicitud_respuesta_id
        UNIQUE (id, respuesta_id);
      ALTER TABLE psi_invitaciones_pruebas ALTER COLUMN solicitud_respuesta_id DROP NOT NULL;
      ALTER TABLE psi_invitaciones_pruebas ADD COLUMN expediente_respuesta_id INTEGER;
      ALTER TABLE psi_invitaciones_pruebas ADD CONSTRAINT fk_invitacion_solicitud_respuesta
        FOREIGN KEY (solicitud_respuesta_id, respuesta_id)
        REFERENCES solicitudes_psi_respuestas_pruebas(id, respuesta_id);
      ALTER TABLE psi_invitaciones_pruebas ADD CONSTRAINT fk_invitacion_expediente_respuesta
        FOREIGN KEY (expediente_respuesta_id, respuesta_id)
        REFERENCES expedientes_psi_respuestas_pruebas(id, respuesta_id);
      ALTER TABLE psi_invitaciones_pruebas ADD CONSTRAINT ck_invitacion_un_origen
        CHECK ((solicitud_respuesta_id IS NOT NULL)::integer + (expediente_respuesta_id IS NOT NULL)::integer = 1)
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder test de expedientes.');
  }
}
