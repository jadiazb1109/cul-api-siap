import { MigrationInterface, QueryRunner } from 'typeorm';

export class DocumentosCsp1828000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE csp_documentos (
        id SERIAL PRIMARY KEY,
        csp_id INTEGER NOT NULL REFERENCES csp(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        documento_id INTEGER NOT NULL REFERENCES documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        UNIQUE (csp_id, documento_id)
      )
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder vínculos de documentos CSP.');
  }
}
