import { MigrationInterface, QueryRunner } from 'typeorm';

export class VincularParentescoRemisiones1819000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE remisiones_ext, m_parentescos IN ACCESS EXCLUSIVE MODE');
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM remisiones_ext r
          WHERE NULLIF(TRIM(r.acudiente_parentesco), '') IS NOT NULL
            AND (SELECT COUNT(*) FROM m_parentescos p
                 WHERE UPPER(TRIM(p.descripcion)) = UPPER(TRIM(r.acudiente_parentesco))) <> 1
        ) THEN
          RAISE EXCEPTION 'No se puede migrar el parentesco de remisiones: existen valores sin una coincidencia única en el catálogo.';
        END IF;
      END $$
    `);
    await queryRunner.query('ALTER TABLE remisiones_ext ADD COLUMN acudiente_parentesco_id INTEGER');
    await queryRunner.query(`
      UPDATE remisiones_ext r SET acudiente_parentesco_id = p.id
      FROM m_parentescos p
      WHERE NULLIF(TRIM(r.acudiente_parentesco), '') IS NOT NULL
        AND UPPER(TRIM(p.descripcion)) = UPPER(TRIM(r.acudiente_parentesco))
    `);
    await queryRunner.query(`
      ALTER TABLE remisiones_ext
        ADD CONSTRAINT fk_remisiones_ext_parentesco FOREIGN KEY (acudiente_parentesco_id)
          REFERENCES m_parentescos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        DROP COLUMN acudiente_parentesco
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la relación de parentesco.');
  }
}
