import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearTiposSolicitud1730000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_tipos_solicitud (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(200) NOT NULL UNIQUE,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_tipos_solicitud');
  }
}
