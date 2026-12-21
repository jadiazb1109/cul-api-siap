import { MigrationInterface, QueryRunner } from 'typeorm';

export class EliminarIdAnteriorEstadosCita1824000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE citas_estados DROP COLUMN id_anterior_expediente');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin recuperar los identificadores anteriores.');
  }
}
