import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearCitas1785000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_estados_cita (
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
        IF EXISTS (SELECT 1 FROM paginas WHERE (id = 22 AND ruta IS DISTINCT FROM 'admin/estados-cita')
          OR (ruta = 'admin/estados-cita' AND id <> 22)) THEN
          RAISE EXCEPTION 'La página o ruta de estados de cita pertenece a otra página';
        END IF;
      END $$
    `);
    const paginas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES (22, 'ESTADOS DE CITA', 'admin/estados-cita', 'Catálogo de estados de cita', TRUE)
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
        (22, 'estados_citas:consultar', 'Permite consultar un estado de cita', TRUE),
        (22, 'estados_citas:exportar', 'Permite exportar los estados de cita', TRUE),
        (22, 'estados_citas:modificar', 'Permite modificar un estado de cita', TRUE),
        (22, 'estados_citas:ver', 'Permite ver la página de estados de cita', TRUE),
        (22, 'estados_citas:adicionar', 'Permite adicionar un estado de cita', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
    await queryRunner.query(`
      CREATE TABLE solicitudes_citas (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        prioridad_id INTEGER NOT NULL REFERENCES m_prioridades(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        gestion_id INTEGER NOT NULL UNIQUE REFERENCES solicitudes_gestiones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL,
        profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        id_estado INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        reprogramada BOOLEAN NOT NULL DEFAULT FALSE,
        observaciones VARCHAR(500) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        id_usuario INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT chk_solicitudes_citas_horario CHECK (fecha_fin > fecha_inicio)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE solicitudes_citas_estados (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        cita_id INTEGER NOT NULL REFERENCES solicitudes_citas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL
      )
    `);
    await queryRunner.query('CREATE INDEX idx_citas_profesional_horario ON solicitudes_citas(profesional_id, fecha_inicio, fecha_fin) WHERE activo = TRUE');
    await queryRunner.query('CREATE INDEX idx_citas_estados_cita ON solicitudes_citas_estados(cita_id, fecha, id)');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones ADD CONSTRAINT fk_gestiones_cita FOREIGN KEY (cita_id) REFERENCES solicitudes_citas(id) ON UPDATE CASCADE ON DELETE RESTRICT');
    await queryRunner.query('CREATE UNIQUE INDEX uq_gestiones_cita ON solicitudes_gestiones(cita_id) WHERE cita_id IS NOT NULL');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX uq_gestiones_cita');
    await queryRunner.query('ALTER TABLE solicitudes_gestiones DROP CONSTRAINT fk_gestiones_cita');
    await queryRunner.dropTable('solicitudes_citas_estados');
    await queryRunner.dropTable('solicitudes_citas');
    await queryRunner.dropTable('m_estados_cita');
  }
}
