import { MigrationInterface, QueryRunner } from 'typeorm';

export class CitaEnGestiones1821000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      LOCK TABLE gestiones, solicitudes_gestiones, expedientes_gestiones, citas
      IN ACCESS EXCLUSIVE MODE
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT gestion_id FROM (
            SELECT gestion_id, cita_id FROM solicitudes_gestiones WHERE cita_id IS NOT NULL
            UNION ALL
            SELECT gestion_id, cita_id FROM expedientes_gestiones WHERE cita_id IS NOT NULL
          ) vinculos
          GROUP BY gestion_id HAVING COUNT(DISTINCT cita_id) > 1
        ) THEN
          RAISE EXCEPTION 'Una gestión está vinculada a distintas citas; revise sus vínculos antes de migrar';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      ALTER TABLE gestiones ADD COLUMN cita_id INTEGER
        REFERENCES citas(id) ON UPDATE CASCADE ON DELETE RESTRICT;
      UPDATE gestiones g SET cita_id = vinculos.cita_id
      FROM (
        SELECT gestion_id, MIN(cita_id) AS cita_id FROM (
          SELECT gestion_id, cita_id FROM solicitudes_gestiones WHERE cita_id IS NOT NULL
          UNION ALL
          SELECT gestion_id, cita_id FROM expedientes_gestiones WHERE cita_id IS NOT NULL
        ) citas_por_gestion GROUP BY gestion_id
      ) vinculos WHERE vinculos.gestion_id = g.id;
      CREATE INDEX idx_gestiones_cita_unificada ON gestiones(cita_id) WHERE cita_id IS NOT NULL;
      ALTER TABLE solicitudes_gestiones DROP COLUMN cita_id;
      ALTER TABLE expedientes_gestiones DROP COLUMN cita_id
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin afectar los vínculos de citas.');
  }
}
