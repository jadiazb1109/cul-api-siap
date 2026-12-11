import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarEstadoSesion1748000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE usuarios_sesiones ADD COLUMN activa boolean NOT NULL DEFAULT true');
    await queryRunner.query('CREATE INDEX idx_usuarios_sesiones_activa_token ON usuarios_sesiones (id_usuario, token) WHERE activa = true');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX idx_usuarios_sesiones_activa_token');
    await queryRunner.query('ALTER TABLE usuarios_sesiones DROP COLUMN activa');
  }
}
