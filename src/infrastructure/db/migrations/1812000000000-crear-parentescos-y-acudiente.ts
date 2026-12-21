import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearParentescosYAcudiente1812000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_parentescos (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query(`
      ALTER TABLE expedientes
        ADD COLUMN acudiente_nombre_completo VARCHAR(500),
        ADD COLUMN acudiente_telefono VARCHAR(500),
        ADD COLUMN acudiente_parentesco_id INTEGER REFERENCES m_parentescos(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder datos de acudientes y parentescos.');
  }
}
