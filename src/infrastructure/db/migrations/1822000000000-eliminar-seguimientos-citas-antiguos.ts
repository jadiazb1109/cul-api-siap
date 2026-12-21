import { MigrationInterface, QueryRunner } from 'typeorm';

export class EliminarSeguimientosCitasAntiguos1822000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE solicitudes_citas_seguimientos');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente ni recuperar los seguimientos eliminados.');
  }
}
