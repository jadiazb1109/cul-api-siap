import { MigrationInterface, QueryRunner } from 'typeorm';

export class InvitacionesTestSolicitud1799000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE psi_invitaciones_pruebas (
        id SERIAL PRIMARY KEY,
        respuesta_id INTEGER NOT NULL UNIQUE REFERENCES psi_respuestas_pruebas(id),
        token_hash CHAR(64) NOT NULL UNIQUE,
        expira_at TIMESTAMPTZ NOT NULL,
        utilizada_at TIMESTAMPTZ
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE psi_invitaciones_pruebas');
  }
}
