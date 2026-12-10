import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearPeriodos1735000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_periodos (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(200) NOT NULL,
        fecha_inicio DATE NOT NULL,
        fecha_fin DATE NOT NULL,
        is_actual BOOLEAN NOT NULL DEFAULT FALSE,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_m_periodos_fechas CHECK (fecha_fin >= fecha_inicio)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_m_periodos_actual
      ON m_periodos(is_actual)
      WHERE is_actual = TRUE
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_periodos');
  }
}
