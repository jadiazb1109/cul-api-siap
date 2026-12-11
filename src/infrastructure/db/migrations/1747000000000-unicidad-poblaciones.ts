import { MigrationInterface, QueryRunner } from 'typeorm';

export class UnicidadPoblaciones1747000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_m_poblaciones_categoria_descripcion_normalizada
      ON m_poblaciones (categoria, lower(btrim(descripcion)))
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX uq_m_poblaciones_categoria_descripcion_normalizada`);
  }
}
