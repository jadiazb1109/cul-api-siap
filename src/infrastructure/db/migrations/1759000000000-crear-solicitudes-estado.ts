import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSolicitudesEstado1759000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE solicitudes_estado (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        solicitud_id INTEGER NOT NULL REFERENCES solicitudes_asesoria(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER REFERENCES m_estados_solicitud(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_solicitudes_estado_solicitud ON solicitudes_estado(solicitud_id)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_estado');
  }
}
