import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgregarExpedienteASolicitudes1792000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE solicitudes_asesoria
      ADD COLUMN expediente_id INTEGER REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_asesoria DROP COLUMN expediente_id');
  }
}
