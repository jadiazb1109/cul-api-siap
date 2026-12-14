import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearExpedientes1791000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE expedientes (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_expediente(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_identificacion_id INTEGER NOT NULL REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        numero_identificacion VARCHAR(40) NOT NULL CHECK (length(trim(numero_identificacion)) > 0),
        lugar_expedicion_identificacion VARCHAR(180),
        nombre_completo VARCHAR(180) NOT NULL CHECK (length(trim(nombre_completo)) > 0),
        fecha_nacimiento DATE,
        estado_civil_id INTEGER REFERENCES m_estados_civil(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        genero_id INTEGER REFERENCES m_generos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        programa_id INTEGER REFERENCES m_programas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        semestre VARCHAR(40),
        correo VARCHAR(160),
        telefono VARCHAR(30),
        direccion VARCHAR(250),
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        info_conquien_vive VARCHAR(255),
        info_cuantos_hijos VARCHAR(10),
        info_familia_cambios_factor VARCHAR(255),
        info_familia_dinamica VARCHAR(255),
        info_seguridad_medica VARCHAR(255),
        info_sisben BOOLEAN,
        info_eps VARCHAR(100),
        info_diagnostico VARCHAR(255),
        info_tratamiento VARCHAR(255)
      )
    `);
    await queryRunner.query('CREATE UNIQUE INDEX uq_expedientes_identificacion ON expedientes (tipo_identificacion_id, upper(trim(numero_identificacion)))');
    await queryRunner.query(`
      CREATE TABLE expedientes_estados (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_expediente(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_expedientes_estados_expediente ON expedientes_estados(expediente_id, fecha, id)');
    await queryRunner.query(`
      CREATE TABLE expedientes_documentos (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        tipo_id INTEGER NOT NULL REFERENCES m_tipos_documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        descripcion VARCHAR(500) NOT NULL,
        ruta VARCHAR(500) NOT NULL,
        nombre_cargado VARCHAR(500) NOT NULL,
        nombre_generado VARCHAR(500) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query('CREATE INDEX idx_expedientes_documentos_expediente ON expedientes_documentos(expediente_id)');
    await queryRunner.query(`
      CREATE TABLE expedientes_gestiones (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        tipo_id INTEGER NOT NULL REFERENCES m_gestiones_tipos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_contacto_id INTEGER NOT NULL REFERENCES m_gestiones_tipos_contacto(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        resultado_id INTEGER NOT NULL REFERENCES m_gestiones_resultados(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        medio VARCHAR(100),
        agendo_cita BOOLEAN NOT NULL DEFAULT FALSE,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        cita_id INTEGER,
        gestion TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        UNIQUE (id, expediente_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE expedientes_citas (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        prioridad_id INTEGER NOT NULL REFERENCES m_prioridades(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        gestion_id INTEGER NOT NULL UNIQUE,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL,
        profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        reprogramada BOOLEAN NOT NULL DEFAULT FALSE,
        observaciones VARCHAR(500) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT chk_expedientes_citas_horario CHECK (fecha_fin > fecha_inicio),
        UNIQUE (id, expediente_id),
        FOREIGN KEY (gestion_id, expediente_id) REFERENCES expedientes_gestiones(id, expediente_id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      ALTER TABLE expedientes_gestiones ADD CONSTRAINT fk_expedientes_gestiones_cita
      FOREIGN KEY (cita_id, expediente_id) REFERENCES expedientes_citas(id, expediente_id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
    await queryRunner.query(`
      CREATE TABLE expedientes_citas_estados (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        cita_id INTEGER NOT NULL,
        estado_id INTEGER NOT NULL REFERENCES m_estados_cita(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha_inicio TIMESTAMP NOT NULL,
        fecha_fin TIMESTAMP NOT NULL,
        FOREIGN KEY (cita_id, expediente_id) REFERENCES expedientes_citas(id, expediente_id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_expedientes_gestiones_expediente ON expedientes_gestiones(expediente_id, fecha, id)');
    await queryRunner.query('CREATE INDEX idx_expedientes_gestiones_cita ON expedientes_gestiones(cita_id) WHERE cita_id IS NOT NULL');
    await queryRunner.query('CREATE INDEX idx_expedientes_citas_profesional_horario ON expedientes_citas(profesional_id, fecha_inicio, fecha_fin) WHERE activo = TRUE');
    await queryRunner.query('CREATE INDEX idx_expedientes_citas_estados_cita ON expedientes_citas_estados(cita_id, fecha, id)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('expedientes_citas_estados');
    await queryRunner.query('ALTER TABLE expedientes_gestiones DROP CONSTRAINT fk_expedientes_gestiones_cita');
    await queryRunner.dropTable('expedientes_citas');
    await queryRunner.dropTable('expedientes_gestiones');
    await queryRunner.dropTable('expedientes_documentos');
    await queryRunner.dropTable('expedientes_estados');
    await queryRunner.dropTable('expedientes');
  }
}
