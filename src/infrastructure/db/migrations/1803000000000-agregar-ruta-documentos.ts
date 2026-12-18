import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarRutaDocumentos1803000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE documentos ADD COLUMN ruta VARCHAR(500)');
    await queryRunner.query('UPDATE documentos SET ruta = nombre_generado');
    await queryRunner.query('ALTER TABLE documentos ALTER COLUMN ruta SET NOT NULL');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder las rutas de los documentos.');
  }
}
