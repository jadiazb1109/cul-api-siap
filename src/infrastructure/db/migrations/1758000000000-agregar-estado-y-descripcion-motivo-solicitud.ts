import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarEstadoYDescripcionMotivoSolicitud1758000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_asesoria
        ADD COLUMN motivo_descripcion VARCHAR(500),
        ADD COLUMN estado_id INTEGER REFERENCES m_estados_solicitud(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_asesoria
        DROP COLUMN estado_id,
        DROP COLUMN motivo_descripcion
    `);
  }
}
