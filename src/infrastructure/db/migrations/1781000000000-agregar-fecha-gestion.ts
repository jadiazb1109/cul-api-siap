import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarFechaGestion1781000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ADD COLUMN fecha_gestion TIMESTAMP');
    await queryRunner.query('UPDATE solicitudes_gestiones SET fecha_gestion = fecha');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ALTER COLUMN fecha_gestion SET NOT NULL');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ALTER COLUMN fecha SET DEFAULT CURRENT_TIMESTAMP');
    await queryRunner.query('DROP INDEX idx_solicitudes_gestiones_solicitud');
    await queryRunner.query('CREATE INDEX idx_solicitudes_gestiones_solicitud ON solicitudes_gestiones(solicitud_id, fecha_gestion, id)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX idx_solicitudes_gestiones_solicitud');
    await queryRunner.query('UPDATE solicitudes_gestiones SET fecha = fecha_gestion');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ALTER COLUMN fecha DROP DEFAULT');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones DROP COLUMN fecha_gestion');
    await queryRunner.query('CREATE INDEX idx_solicitudes_gestiones_solicitud ON solicitudes_gestiones(solicitud_id, fecha, id)');
  }
}
