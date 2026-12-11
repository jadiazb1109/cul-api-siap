import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearMotivosSolicitud1754000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_motivos_solicitud (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query(`
      ALTER TABLE solicitudes_asesoria
      ADD COLUMN motivo_id INTEGER REFERENCES m_motivos_solicitud(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_asesoria DROP COLUMN motivo_id');
    await queryRunner.dropTable('m_motivos_solicitud');
  }
}
