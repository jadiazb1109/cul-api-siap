import { MigrationInterface, QueryRunner } from 'typeorm';

export class PlantillaNotificaciones1806000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE notificaciones ADD COLUMN plantilla TEXT NOT NULL DEFAULT ''");
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
      VALUES (27, 'notificaciones:modificar', 'Permite modificar la plantilla y el estado de una notificación', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder las plantillas.');
  }
}
