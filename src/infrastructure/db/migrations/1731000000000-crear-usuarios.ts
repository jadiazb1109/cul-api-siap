import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearUsuarios1731000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE usuarios (
        id SERIAL PRIMARY KEY,
        usuario VARCHAR(60) NOT NULL UNIQUE,
        nombre VARCHAR(120) NOT NULL,
        correo VARCHAR(150) NOT NULL UNIQUE,
        clave VARCHAR(255) NOT NULL,
        tema_dx VARCHAR(40),
        codigo_recuperacion VARCHAR(60),
        codigo_recuperacion_expira_at TIMESTAMP,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('usuarios');
  }
}
