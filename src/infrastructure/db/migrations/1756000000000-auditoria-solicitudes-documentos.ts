import { MigrationInterface, QueryRunner } from 'typeorm';

export class AuditoriaSolicitudesDocumentos1756000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_documentos
        ADD COLUMN usuario_id INTEGER REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        ADD COLUMN created_at TIMESTAMP,
        ADD COLUMN updated_at TIMESTAMP
    `);
    await queryRunner.query('UPDATE solicitudes_documentos SET created_at = fecha');
    await queryRunner.query(`
      ALTER TABLE solicitudes_documentos
        ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
        ALTER COLUMN created_at SET NOT NULL,
        ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_documentos
        DROP COLUMN usuario_id,
        DROP COLUMN created_at,
        DROP COLUMN updated_at
    `);
  }
}
