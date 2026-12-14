import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearCatalogosGestion1770000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const tabla of ['m_gestiones_tipos', 'm_gestiones_tipos_contacto', 'm_gestiones_resultados']) {
      await queryRunner.query(`
        CREATE TABLE ${tabla} (
          id SERIAL PRIMARY KEY,
          descripcion VARCHAR(255) NOT NULL,
          ${tabla === 'm_gestiones_resultados' ? 'gestion BOOLEAN NOT NULL DEFAULT TRUE,' : ''}
          activo BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);
    }

    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM paginas
          WHERE (id = 19 AND ruta IS DISTINCT FROM 'admin/tipos-gestion')
             OR (id = 20 AND ruta IS DISTINCT FROM 'admin/tipos-contacto')
             OR (id = 21 AND ruta IS DISTINCT FROM 'admin/resultados-gestion')
             OR (ruta = 'admin/tipos-gestion' AND id <> 19)
             OR (ruta = 'admin/tipos-contacto' AND id <> 20)
             OR (ruta = 'admin/resultados-gestion' AND id <> 21)
        ) THEN
          RAISE EXCEPTION 'Las páginas o rutas de los catálogos de gestión pertenecen a otras páginas';
        END IF;
      END $$
    `);
    const paginasInsertadas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES
        (19, 'TIPOS DE GESTION', 'admin/tipos-gestion', 'Catálogo de tipos de gestión', TRUE),
        (20, 'TIPOS DE CONTACTO', 'admin/tipos-contacto', 'Catálogo de tipos de contacto', TRUE),
        (21, 'RESULTADOS DE GESTION', 'admin/resultados-gestion', 'Catálogo de resultados de gestión', TRUE)
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    `);
    if (paginasInsertadas.length) {
      await queryRunner.query(`
        SELECT setval(
          pg_get_serial_sequence('paginas', 'id'),
          GREATEST((SELECT MAX(id) FROM paginas), nextval(pg_get_serial_sequence('paginas', 'id')))
        )
      `);
    }
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
      VALUES
        (19, 'tipos_gestion:adicionar', 'Permite adicionar un tipo de gestion', TRUE),
        (19, 'tipos_gestion:consultar', 'Permite consultar un tipo de gestion', TRUE),
        (19, 'tipos_gestion:exportar', 'Permite exportar los tipos de gestion', TRUE),
        (19, 'tipos_gestion:modificar', 'Permite modificar un tipo de gestion', TRUE),
        (19, 'tipos_gestion:ver', 'Permite ver la página de tipos de gestion', TRUE),
        (20, 'tipos_contacto:adicionar', 'Permite adicionar un tipo de contacto', TRUE),
        (20, 'tipos_contacto:consultar', 'Permite consultar un tipo de contacto', TRUE),
        (20, 'tipos_contacto:exportar', 'Permite exportar los tipos de contacto', TRUE),
        (20, 'tipos_contacto:modificar', 'Permite modificar un tipo de contacto', TRUE),
        (20, 'tipos_contacto:ver', 'Permite ver la página de tipos de contacto', TRUE),
        (21, 'resultados_gestion:adicionar', 'Permite adicionar un resultado de gestion', TRUE),
        (21, 'resultados_gestion:consultar', 'Permite consultar un resultado de gestion', TRUE),
        (21, 'resultados_gestion:exportar', 'Permite exportar los resultados de gestion', TRUE),
        (21, 'resultados_gestion:modificar', 'Permite modificar un resultado de gestion', TRUE),
        (21, 'resultados_gestion:ver', 'Permite ver la página de resultados de gestion', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_gestiones_resultados');
    await queryRunner.dropTable('m_gestiones_tipos_contacto');
    await queryRunner.dropTable('m_gestiones_tipos');
  }
}
