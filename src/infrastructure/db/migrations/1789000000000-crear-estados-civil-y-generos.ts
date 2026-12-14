import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearEstadosCivilYGeneros1789000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const tabla of ['m_estados_civil', 'm_generos']) {
      await queryRunner.query(`
        CREATE TABLE ${tabla} (
          id SERIAL PRIMARY KEY,
          descripcion VARCHAR(255) NOT NULL,
          activo BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_generos');
    await queryRunner.dropTable('m_estados_civil');
  }
}
