import { MigrationInterface, QueryRunner } from 'typeorm';

export class CorreoInvitacionTest1810000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE psi_invitaciones_pruebas ADD COLUMN correo_destinatario VARCHAR(160)');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder los correos de invitación.');
  }
}
