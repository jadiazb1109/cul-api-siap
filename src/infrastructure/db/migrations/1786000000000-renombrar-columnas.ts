import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenombrarColumnas1786000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_citas RENAME COLUMN id_estado TO estado_id');
    await queryRunner.query('ALTER TABLE solicitudes_citas RENAME COLUMN id_usuario TO usuario_id');
    await queryRunner.query('ALTER TABLE m_periodos RENAME COLUMN is_actual TO es_actual');
    await queryRunner.query('ALTER TABLE solicitudes_documentos RENAME COLUMN id_solicitud TO solicitud_id');
    await queryRunner.query('ALTER TABLE usuarios_sesiones RENAME COLUMN id_usuario TO usuario_id');
    await queryRunner.query('ALTER TABLE logs RENAME COLUMN user_id TO usuario_id');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE logs RENAME COLUMN usuario_id TO user_id');
    await queryRunner.query('ALTER TABLE usuarios_sesiones RENAME COLUMN usuario_id TO id_usuario');
    await queryRunner.query('ALTER TABLE solicitudes_documentos RENAME COLUMN solicitud_id TO id_solicitud');
    await queryRunner.query('ALTER TABLE m_periodos RENAME COLUMN es_actual TO is_actual');
    await queryRunner.query('ALTER TABLE solicitudes_citas RENAME COLUMN usuario_id TO id_usuario');
    await queryRunner.query('ALTER TABLE solicitudes_citas RENAME COLUMN estado_id TO id_estado');
  }
}
