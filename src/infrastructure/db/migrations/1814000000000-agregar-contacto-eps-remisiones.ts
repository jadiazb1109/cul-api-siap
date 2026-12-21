import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarContactoEpsRemisiones1814000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE remisiones_ext
        ADD COLUMN eps_contacto VARCHAR(255),
        ADD COLUMN eps_telefono VARCHAR(255),
        ADD COLUMN eps_correo VARCHAR(255),
        ADD COLUMN usuario_id INTEGER REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder datos de las remisiones.');
  }
}
