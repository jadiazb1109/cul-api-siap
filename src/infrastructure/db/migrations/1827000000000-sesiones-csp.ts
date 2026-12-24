import { MigrationInterface, QueryRunner } from 'typeorm';

export class SesionesCsp1827000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE expedientes
        ADD COLUMN acudiente_tipo_identificacion_id INTEGER REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        ADD COLUMN acudiente_numero_identificacion VARCHAR(40),
        ADD COLUMN acudiente_correo VARCHAR(500),
        ADD COLUMN acudiente_direccion VARCHAR(500);
      CREATE TABLE m_estados_sesiones_csp (
        id SERIAL PRIMARY KEY, descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE csp (
        id SERIAL PRIMARY KEY, fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_sesiones_csp(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_identificacion_id INTEGER NOT NULL REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        numero_identificacion VARCHAR(40) NOT NULL, nombre_completo VARCHAR(500) NOT NULL,
        correo VARCHAR NOT NULL, telefono VARCHAR NOT NULL, direccion VARCHAR NOT NULL,
        fecha_nacimiento DATE NOT NULL,
        programa_id INTEGER NOT NULL REFERENCES m_programas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        semestre VARCHAR NOT NULL,
        estado_civil_id INTEGER NOT NULL REFERENCES m_estados_civil(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        motivo_id INTEGER NOT NULL REFERENCES m_motivos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        motivo_descripcion TEXT NOT NULL,
        acudiente_tipo_identificacion_id INTEGER NOT NULL REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        acudiente_numero_identificacion VARCHAR(40) NOT NULL, acudiente_nombre_completo VARCHAR NOT NULL,
        acudiente_telefono VARCHAR NOT NULL, acudiente_correo VARCHAR NOT NULL, acudiente_direccion VARCHAR NOT NULL,
        acudiente_parentesco_id INTEGER NOT NULL REFERENCES m_parentescos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE expedientes_csp (
        id SERIAL PRIMARY KEY,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        csp_id INTEGER NOT NULL UNIQUE REFERENCES csp(id) ON UPDATE CASCADE ON DELETE RESTRICT
      );
      CREATE INDEX idx_expedientes_csp_expediente ON expedientes_csp(expediente_id);
      CREATE TABLE csp_sesiones (
        id SERIAL PRIMARY KEY, fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        csp_id INTEGER NOT NULL REFERENCES csp(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        asistencia VARCHAR NOT NULL, temas VARCHAR NOT NULL, observaciones TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX idx_csp_sesiones_csp ON csp_sesiones(csp_id);
      CREATE TABLE csp_sesiones_estados (
        id SERIAL PRIMARY KEY, fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        csp_id INTEGER NOT NULL REFERENCES csp(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        estado_id INTEGER NOT NULL REFERENCES m_estados_sesiones_csp(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      );
      CREATE INDEX idx_csp_sesiones_estados_csp ON csp_sesiones_estados(csp_id);
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder datos de CSP.');
  }
}
