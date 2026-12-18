import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearNotificaciones1805000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM paginas WHERE (id = 27 AND ruta IS DISTINCT FROM 'admin/notificaciones')
          OR (ruta = 'admin/notificaciones' AND id <> 27)) THEN
          RAISE EXCEPTION 'La página o ruta de notificaciones pertenece a otra página';
        END IF;
      END $$
    `);
    const paginas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES (27, 'NOTIFICACIONES', 'admin/notificaciones', 'Administra los destinatarios de notificaciones', TRUE)
      ON CONFLICT (id) DO NOTHING RETURNING id
    `);
    if (paginas.length) {
      await queryRunner.query(`
        SELECT setval(pg_get_serial_sequence('paginas', 'id'),
          GREATEST((SELECT MAX(id) FROM paginas), nextval(pg_get_serial_sequence('paginas', 'id'))))
      `);
    }
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo) VALUES
        (27, 'notificaciones:ver', 'Permite ver la página de notificaciones', TRUE),
        (27, 'notificaciones:asignar', 'Permite asignar correos a las notificaciones', TRUE),
        (27, 'notificaciones:consultar', 'Permite consultar una notificación', TRUE),
        (27, 'notificaciones:exportar', 'Permite exportar las notificaciones', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
    await queryRunner.query(`
      CREATE TABLE notificaciones (
        id SERIAL PRIMARY KEY,
        pagina_id INTEGER NOT NULL REFERENCES paginas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        descripcion VARCHAR(255) NOT NULL CHECK (length(trim(descripcion)) > 0),
        activo BOOLEAN NOT NULL DEFAULT TRUE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE notificaciones_correos (
        id SERIAL PRIMARY KEY,
        notificacion_id INTEGER NOT NULL REFERENCES notificaciones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        correo VARCHAR(150) NOT NULL CHECK (length(trim(correo)) > 0)
      )
    `);
    await queryRunner.query('CREATE INDEX idx_notificaciones_pagina ON notificaciones(pagina_id)');
    await queryRunner.query('CREATE UNIQUE INDEX uq_notificaciones_correo ON notificaciones_correos(notificacion_id, lower(trim(correo)))');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder notificaciones y destinatarios.');
  }
}
