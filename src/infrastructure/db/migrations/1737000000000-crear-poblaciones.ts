import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearPoblaciones1737000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_poblaciones (
        id SERIAL PRIMARY KEY,
        categoria VARCHAR(20) NOT NULL,
        descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_m_poblaciones_categoria
          CHECK (categoria IN ('PROGRAMA', 'DEPARTAMENTO'))
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_m_poblaciones_categoria ON m_poblaciones(categoria)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_poblaciones');
  }
}
