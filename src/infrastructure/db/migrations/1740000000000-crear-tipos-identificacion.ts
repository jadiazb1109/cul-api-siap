import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearTiposIdentificacion1740000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_tipos_identificacion (
        id SERIAL PRIMARY KEY,
        abreviatura VARCHAR(10) NOT NULL UNIQUE,
        descripcion VARCHAR(255) NOT NULL UNIQUE,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_tipos_identificacion');
  }
}
