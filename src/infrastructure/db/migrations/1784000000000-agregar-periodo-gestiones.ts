import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarPeriodoGestiones1784000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_gestiones
      ADD COLUMN periodo_id INTEGER REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_gestiones DROP COLUMN periodo_id');
  }
}
