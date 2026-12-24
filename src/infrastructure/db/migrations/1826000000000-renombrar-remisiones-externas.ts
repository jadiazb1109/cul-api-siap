import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenombrarRemisionesExternas1826000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE paginas, permisos, roles_permisos, remisiones_ext, expedientes_remisiones_ext, remisiones_ext_notificaciones, remisiones_ext_documentos, eps IN ACCESS EXCLUSIVE MODE');
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM paginas WHERE
          (id = 28 AND ruta IS DISTINCT FROM 'admin/remisiones-ext' AND ruta IS DISTINCT FROM 'admin/remisiones-externas')
          OR (id <> 28 AND ruta = 'admin/remisiones-externas')) THEN
          RAISE EXCEPTION 'Conflicto en la ruta de la página de remisiones externas';
        END IF;
        IF EXISTS (
          SELECT 1 FROM permisos anterior
          JOIN permisos nuevo ON nuevo.pagina_id = anterior.pagina_id
            AND nuevo.codigo = replace(anterior.codigo, 'remisiones_ext', 'remisiones_externas')
          WHERE anterior.pagina_id = 28
            AND anterior.codigo ~ '^remisiones_ext(:|_documentos:)'
        ) THEN
          RAISE EXCEPTION 'Existen permisos antiguos y nuevos de remisiones externas con el mismo código';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      UPDATE paginas SET titulo = 'REMISIONES EXTERNAS',
        ruta = 'admin/remisiones-externas',
        descripcion = 'Administra las remisiones externas'
      WHERE id = 28;
      UPDATE permisos SET codigo = replace(codigo, 'remisiones_ext', 'remisiones_externas')
      WHERE pagina_id = 28 AND codigo ~ '^remisiones_ext(:|_documentos:)';
      ALTER TABLE remisiones_ext RENAME TO remisiones_externas;
      ALTER TABLE expedientes_remisiones_ext RENAME TO expedientes_remisiones_externas;
      ALTER TABLE remisiones_ext_notificaciones RENAME TO remisiones_externas_notificaciones;
      ALTER TABLE remisiones_ext_documentos RENAME TO remisiones_externas_documentos;
      ALTER TABLE expedientes_remisiones_externas RENAME COLUMN remisiones_ext_id TO remisiones_externas_id;
      ALTER TABLE remisiones_externas_notificaciones RENAME COLUMN remisiones_ext_id TO remisiones_externas_id;
      ALTER TABLE remisiones_externas_documentos RENAME COLUMN remisiones_ext_id TO remisiones_externas_id;
    `);
    await queryRunner.query(`
      DO $$
      DECLARE objeto record; nuevo text;
      BEGIN
        FOR objeto IN
          SELECT c.conname, c.conrelid::regclass AS tabla
          FROM pg_constraint c
          JOIN pg_namespace n ON n.oid = c.connamespace
          WHERE n.nspname = current_schema() AND position('remisiones_ext' in c.conname) > 0
        LOOP
          nuevo := left(replace(replace(objeto.conname, 'remisiones_ext_eps_', 'eps_'),
            'remisiones_ext', 'remisiones_externas'), 63);
          EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', objeto.tabla, objeto.conname, nuevo);
        END LOOP;
        FOR objeto IN
          SELECT c.relname, c.relkind
          FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
          WHERE n.nspname = current_schema() AND c.relkind IN ('i', 'S')
            AND position('remisiones_ext' in c.relname) > 0
        LOOP
          nuevo := left(replace(replace(objeto.relname, 'remisiones_ext_eps_', 'eps_'),
            'remisiones_ext', 'remisiones_externas'), 63);
          EXECUTE format('ALTER %s %I.%I RENAME TO %I',
            CASE objeto.relkind WHEN 'S' THEN 'SEQUENCE' ELSE 'INDEX' END,
            current_schema(), objeto.relname, nuevo);
        END LOOP;
      END $$
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin afectar rutas y permisos.');
  }
}
