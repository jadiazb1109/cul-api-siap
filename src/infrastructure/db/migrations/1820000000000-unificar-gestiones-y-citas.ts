import { MigrationInterface, QueryRunner } from 'typeorm';

export class UnificarGestionesYCitas1820000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      LOCK TABLE solicitudes_gestiones, expedientes_gestiones, solicitudes_citas, expedientes_citas,
        solicitudes_citas_estados, expedientes_citas_estados, solicitudes_citas_seguimientos IN ACCESS EXCLUSIVE MODE
    `);
    await queryRunner.query(`
      CREATE TABLE gestiones (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_id INTEGER NOT NULL REFERENCES m_gestiones_tipos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_contacto_id INTEGER NOT NULL REFERENCES m_gestiones_tipos_contacto(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        resultado_id INTEGER NOT NULL REFERENCES m_gestiones_resultados(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        medio VARCHAR(100),
        agendo_cita BOOLEAN NOT NULL DEFAULT FALSE,
        gestion TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      );
      INSERT INTO gestiones (id, created_at, fecha, periodo_id, tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id)
        SELECT id, created_at, fecha, periodo_id, tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id
        FROM solicitudes_gestiones;
      SELECT setval(pg_get_serial_sequence('gestiones', 'id'),
        COALESCE((SELECT MAX(id) FROM gestiones), 1), EXISTS (SELECT 1 FROM gestiones));
      CREATE TEMP TABLE gestiones_expediente_mapa (anterior_id INTEGER PRIMARY KEY, gestion_id INTEGER NOT NULL UNIQUE) ON COMMIT DROP;
      INSERT INTO gestiones_expediente_mapa
        SELECT id, nextval(pg_get_serial_sequence('gestiones', 'id')) FROM expedientes_gestiones ORDER BY id;
      INSERT INTO gestiones (id, created_at, fecha, periodo_id, tipo_id, tipo_contacto_id, resultado_id, medio, agendo_cita, gestion, activo, usuario_id)
        SELECT mapa.gestion_id, g.created_at, g.fecha, g.periodo_id, g.tipo_id, g.tipo_contacto_id, g.resultado_id,
          g.medio, g.agendo_cita, g.gestion, g.activo, g.usuario_id
        FROM expedientes_gestiones g JOIN gestiones_expediente_mapa mapa ON mapa.anterior_id = g.id
    `);
    await queryRunner.query(`
      CREATE TABLE citas (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        prioridad_id INTEGER NOT NULL REFERENCES m_prioridades(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        gestion_id INTEGER NOT NULL UNIQUE REFERENCES gestiones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL,
        profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        reprogramada BOOLEAN NOT NULL DEFAULT FALSE,
        observaciones VARCHAR(500) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CHECK (fecha_fin > fecha_inicio),
        UNIQUE (id, gestion_id)
      );
      INSERT INTO citas (id, fecha, periodo_id, prioridad_id, gestion_id, fecha_inicio, fecha_fin, profesional_id, estado_id, reprogramada, observaciones, activo, usuario_id)
        SELECT id, fecha, periodo_id, prioridad_id, gestion_id, fecha_inicio, fecha_fin, profesional_id, estado_id, reprogramada, observaciones, activo, usuario_id
        FROM solicitudes_citas;
      SELECT setval(pg_get_serial_sequence('citas', 'id'),
        COALESCE((SELECT MAX(id) FROM citas), 1), EXISTS (SELECT 1 FROM citas));
      CREATE TEMP TABLE citas_expediente_mapa (anterior_id INTEGER PRIMARY KEY, cita_id INTEGER NOT NULL UNIQUE) ON COMMIT DROP;
      INSERT INTO citas_expediente_mapa
        SELECT id, nextval(pg_get_serial_sequence('citas', 'id')) FROM expedientes_citas ORDER BY id;
      INSERT INTO citas (id, fecha, periodo_id, prioridad_id, gestion_id, fecha_inicio, fecha_fin, profesional_id, estado_id, reprogramada, observaciones, activo, usuario_id)
        SELECT mapa.cita_id, c.fecha, c.periodo_id, c.prioridad_id, g.gestion_id, c.fecha_inicio, c.fecha_fin, c.profesional_id,
          c.estado_id, c.reprogramada, c.observaciones, c.activo, c.usuario_id
        FROM expedientes_citas c JOIN citas_expediente_mapa mapa ON mapa.anterior_id = c.id
        JOIN gestiones_expediente_mapa g ON g.anterior_id = c.gestion_id;
      CREATE INDEX idx_citas_profesional_horario_unificada ON citas(profesional_id, fecha_inicio, fecha_fin) WHERE activo = TRUE
    `);
    await queryRunner.query(`
      CREATE TABLE citas_estados (
        id SERIAL PRIMARY KEY,
        id_anterior_expediente INTEGER UNIQUE,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        cita_id INTEGER NOT NULL REFERENCES citas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL
      );
      INSERT INTO citas_estados (id, fecha, cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
        SELECT id, fecha, cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin FROM solicitudes_citas_estados;
      SELECT setval(pg_get_serial_sequence('citas_estados', 'id'),
        COALESCE((SELECT MAX(id) FROM citas_estados), 1), EXISTS (SELECT 1 FROM citas_estados));
      INSERT INTO citas_estados (id_anterior_expediente, fecha, cita_id, estado_id, usuario_id, fecha_inicio, fecha_fin)
        SELECT h.id, h.fecha, mapa.cita_id, h.estado_id, h.usuario_id, h.fecha_inicio, h.fecha_fin
        FROM expedientes_citas_estados h JOIN citas_expediente_mapa mapa ON mapa.anterior_id = h.cita_id;
      CREATE INDEX idx_citas_estados_unificada ON citas_estados(cita_id, fecha, id)
    `);
    await queryRunner.query(`
      ALTER TABLE solicitudes_citas_seguimientos DROP CONSTRAINT solicitudes_citas_seguimientos_cita_id_fkey;
      ALTER TABLE solicitudes_citas_seguimientos ADD CONSTRAINT fk_citas_seguimientos_cita
        FOREIGN KEY (cita_id) REFERENCES citas(id) ON UPDATE CASCADE ON DELETE RESTRICT;
      ALTER TABLE solicitudes_gestiones RENAME TO solicitudes_gestiones_anterior;
      ALTER TABLE expedientes_gestiones RENAME TO expedientes_gestiones_anterior;
      ALTER TABLE solicitudes_citas RENAME TO solicitudes_citas_anterior;
      ALTER TABLE expedientes_citas RENAME TO expedientes_citas_anterior;
      ALTER TABLE solicitudes_gestiones_anterior RENAME CONSTRAINT solicitudes_gestiones_pkey TO solicitudes_gestiones_anterior_pkey;
      ALTER TABLE expedientes_gestiones_anterior RENAME CONSTRAINT expedientes_gestiones_pkey TO expedientes_gestiones_anterior_pkey;
      ALTER TABLE solicitudes_citas_anterior RENAME CONSTRAINT solicitudes_citas_pkey TO solicitudes_citas_anterior_pkey;
      ALTER TABLE expedientes_citas_anterior RENAME CONSTRAINT expedientes_citas_pkey TO expedientes_citas_anterior_pkey
    `);
    await queryRunner.query(`
      CREATE TABLE solicitudes_gestiones (
        solicitud_id INTEGER NOT NULL REFERENCES solicitudes_asesorias(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        gestion_id INTEGER NOT NULL REFERENCES gestiones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        cita_id INTEGER,
        PRIMARY KEY (solicitud_id, gestion_id)
      );
      CREATE TABLE expedientes_gestiones (
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        gestion_id INTEGER NOT NULL REFERENCES gestiones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        cita_id INTEGER,
        id_anterior INTEGER UNIQUE,
        PRIMARY KEY (expediente_id, gestion_id)
      );
      INSERT INTO solicitudes_gestiones (solicitud_id, gestion_id, cita_id)
        SELECT solicitud_id, id, cita_id FROM solicitudes_gestiones_anterior;
      INSERT INTO expedientes_gestiones (expediente_id, gestion_id, cita_id, id_anterior)
        SELECT g.expediente_id, mapa.gestion_id, c.cita_id, g.id
        FROM expedientes_gestiones_anterior g JOIN gestiones_expediente_mapa mapa ON mapa.anterior_id = g.id
        LEFT JOIN citas_expediente_mapa c ON c.anterior_id = g.cita_id;
      CREATE TABLE solicitudes_citas (
        solicitud_id INTEGER NOT NULL,
        gestion_id INTEGER NOT NULL,
        cita_id INTEGER NOT NULL UNIQUE,
        PRIMARY KEY (solicitud_id, cita_id),
        FOREIGN KEY (solicitud_id, gestion_id) REFERENCES solicitudes_gestiones(solicitud_id, gestion_id) ON UPDATE CASCADE ON DELETE RESTRICT,
        FOREIGN KEY (cita_id, gestion_id) REFERENCES citas(id, gestion_id) ON UPDATE CASCADE ON DELETE RESTRICT
      );
      CREATE TABLE expedientes_citas (
        expediente_id INTEGER NOT NULL,
        gestion_id INTEGER NOT NULL,
        cita_id INTEGER NOT NULL UNIQUE,
        id_anterior INTEGER UNIQUE,
        PRIMARY KEY (expediente_id, cita_id),
        FOREIGN KEY (expediente_id, gestion_id) REFERENCES expedientes_gestiones(expediente_id, gestion_id) ON UPDATE CASCADE ON DELETE RESTRICT,
        FOREIGN KEY (cita_id, gestion_id) REFERENCES citas(id, gestion_id) ON UPDATE CASCADE ON DELETE RESTRICT
      );
      INSERT INTO solicitudes_citas (solicitud_id, gestion_id, cita_id)
        SELECT g.solicitud_id, c.gestion_id, c.id
        FROM solicitudes_citas_anterior c JOIN solicitudes_gestiones_anterior g ON g.id = c.gestion_id;
      INSERT INTO expedientes_citas (expediente_id, gestion_id, cita_id, id_anterior)
        SELECT c.expediente_id, g.gestion_id, mapa.cita_id, c.id
        FROM expedientes_citas_anterior c JOIN citas_expediente_mapa mapa ON mapa.anterior_id = c.id
        JOIN gestiones_expediente_mapa g ON g.anterior_id = c.gestion_id;
      ALTER TABLE solicitudes_gestiones ADD CONSTRAINT fk_solicitudes_gestiones_cita_nueva
        FOREIGN KEY (solicitud_id, cita_id) REFERENCES solicitudes_citas(solicitud_id, cita_id) ON UPDATE CASCADE ON DELETE RESTRICT;
      ALTER TABLE expedientes_gestiones ADD CONSTRAINT fk_expedientes_gestiones_cita_nueva
        FOREIGN KEY (expediente_id, cita_id) REFERENCES expedientes_citas(expediente_id, cita_id) ON UPDATE CASCADE ON DELETE RESTRICT;
      CREATE INDEX idx_solicitudes_gestiones_gestion ON solicitudes_gestiones(gestion_id);
      CREATE INDEX idx_solicitudes_gestiones_cita_nueva ON solicitudes_gestiones(cita_id) WHERE cita_id IS NOT NULL;
      CREATE INDEX idx_expedientes_gestiones_gestion ON expedientes_gestiones(gestion_id);
      CREATE INDEX idx_expedientes_gestiones_cita_nueva ON expedientes_gestiones(cita_id) WHERE cita_id IS NOT NULL
    `);
    await queryRunner.query(`
      DROP TABLE solicitudes_citas_estados;
      DROP TABLE expedientes_citas_estados;
      ALTER TABLE solicitudes_gestiones_anterior DROP CONSTRAINT fk_gestiones_cita;
      ALTER TABLE expedientes_gestiones_anterior DROP CONSTRAINT fk_expedientes_gestiones_cita;
      DROP TABLE solicitudes_citas_anterior;
      DROP TABLE expedientes_citas_anterior;
      DROP TABLE solicitudes_gestiones_anterior;
      DROP TABLE expedientes_gestiones_anterior
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin afectar los registros y sus vínculos.');
  }
}
