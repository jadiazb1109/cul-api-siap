import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearEstadosSolicitud1757000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_estados_solicitud (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM paginas WHERE id = 18 AND ruta <> 'admin/estados-solicitud')
          OR EXISTS (SELECT 1 FROM paginas WHERE ruta = 'admin/estados-solicitud' AND id <> 18) THEN
          RAISE EXCEPTION 'La página 18 o la ruta de estados de solicitud ya pertenece a otra página';
        END IF;
      END $$
    `);
    const paginasInsertadas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES (18, 'ESTADOS DE SOLICITUD', 'admin/estados-solicitud', 'Catálogo de estados de solicitud', TRUE)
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
        (18, 'estados_solicitud:consultar', 'Consultar estados de solicitud', TRUE),
        (18, 'estados_solicitud:exportar', 'Exportar estados de solicitud', TRUE),
        (18, 'estados_solicitud:modificar', 'Modificar estados de solicitud', TRUE),
        (18, 'estados_solicitud:ver', 'Ver estados de solicitud', TRUE),
        (18, 'estados_solicitud:adicionar', 'Adicionar estados de solicitud', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('m_estados_solicitud');
  }
}
