import { MigrationInterface, QueryRunner } from 'typeorm';

export class PermitirGestionesPorCita1788000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX uq_gestiones_cita');
    await queryRunner.query('CREATE INDEX idx_gestiones_cita ON solicitudes_gestiones(cita_id) WHERE cita_id IS NOT NULL');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX idx_gestiones_cita');
    await queryRunner.query('CREATE UNIQUE INDEX uq_gestiones_cita ON solicitudes_gestiones(cita_id) WHERE cita_id IS NOT NULL');
  }
}
