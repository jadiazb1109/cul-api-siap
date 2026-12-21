import { MigrationInterface, QueryRunner } from 'typeorm';

export class DocumentosRemisionesExternas1818000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE remisiones_ext_documentos (
        id SERIAL PRIMARY KEY,
        remisiones_ext_id INTEGER NOT NULL REFERENCES remisiones_ext(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        documento_id INTEGER NOT NULL REFERENCES documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        UNIQUE (remisiones_ext_id, documento_id)
      )
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder vínculos de documentos.');
  }
}
