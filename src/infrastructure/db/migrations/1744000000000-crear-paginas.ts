import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearPaginas1744000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE paginas (
        id SERIAL PRIMARY KEY,
        titulo VARCHAR(255) NOT NULL,
        ruta VARCHAR(255) NOT NULL UNIQUE,
        descripcion TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('paginas');
  }
}
