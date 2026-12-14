import { MigrationInterface, QueryRunner } from 'typeorm';

export class OrdenarFechasGestiones1783000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_gestiones RENAME COLUMN fecha TO created_at');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones RENAME COLUMN fecha_gestion TO fecha');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ALTER COLUMN fecha SET DEFAULT CURRENT_TIMESTAMP');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ALTER COLUMN fecha DROP DEFAULT');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones RENAME COLUMN fecha TO fecha_gestion');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones RENAME COLUMN created_at TO fecha');
  }
}
