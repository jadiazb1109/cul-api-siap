import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenombrarSolicitudesEstados1760000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_estado RENAME TO solicitudes_estados');
    await queryRunner.query('ALTER INDEX idx_solicitudes_estado_solicitud RENAME TO idx_solicitudes_estados_solicitud');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER INDEX idx_solicitudes_estados_solicitud RENAME TO idx_solicitudes_estado_solicitud');
    await queryRunner.query('ALTER TABLE solicitudes_estados RENAME TO solicitudes_estado');
  }
}
