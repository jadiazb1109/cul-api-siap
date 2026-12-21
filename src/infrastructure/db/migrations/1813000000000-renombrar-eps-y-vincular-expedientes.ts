import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenombrarEpsYVincularExpedientes1813000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE remisiones_ext_eps, expedientes IN ACCESS EXCLUSIVE MODE');
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM expedientes e
          WHERE NULLIF(TRIM(e.info_eps), '') IS NOT NULL
            AND (SELECT COUNT(*) FROM remisiones_ext_eps eps
                 WHERE UPPER(TRIM(eps.eps)) = UPPER(TRIM(e.info_eps))) <> 1
        ) THEN
          RAISE EXCEPTION 'No se puede migrar info_eps: existen valores sin una EPS coincidente única en el catálogo.';
        END IF;
      END $$
    `);
    await queryRunner.query('ALTER TABLE remisiones_ext_eps RENAME TO eps');
    await queryRunner.query(`
      UPDATE expedientes e SET info_eps = eps.id::text
      FROM eps WHERE UPPER(TRIM(eps.eps)) = UPPER(TRIM(e.info_eps))
        AND NULLIF(TRIM(e.info_eps), '') IS NOT NULL
    `);
    await queryRunner.query("UPDATE expedientes SET info_eps = NULL WHERE NULLIF(TRIM(info_eps), '') IS NULL");
    await queryRunner.query(`
      ALTER TABLE expedientes
        ALTER COLUMN info_eps TYPE INTEGER USING info_eps::integer,
        ADD CONSTRAINT fk_expedientes_info_eps FOREIGN KEY (info_eps)
          REFERENCES eps(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la relación de EPS en expedientes.');
  }
}
