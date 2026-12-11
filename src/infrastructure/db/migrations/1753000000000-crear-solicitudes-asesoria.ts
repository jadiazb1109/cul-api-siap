import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSolicitudesAsesoria1753000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE solicitudes_asesoria (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        prioridad_id INTEGER REFERENCES m_prioridades(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        profesional_id INTEGER REFERENCES profesionales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_solicitud_id INTEGER NOT NULL REFERENCES m_tipos_solicitud(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_remision_id INTEGER REFERENCES m_tipos_remision(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        remitente_nombre VARCHAR(150),
        remitente_cargo VARCHAR(150),
        remitente_correo VARCHAR(160),
        remitente_telefono VARCHAR(30),
        poblacion_id INTEGER NOT NULL REFERENCES m_poblaciones(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        programa_id INTEGER REFERENCES m_programas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        departamento_id INTEGER REFERENCES m_departamentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        nombre_completo VARCHAR(180) NOT NULL,
        tipo_identificacion_id INTEGER REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        numero_identificacion VARCHAR(40),
        correo VARCHAR(160),
        telefono VARCHAR(30),
        observaciones TEXT NOT NULL,
        acepta_tratamiento_datos BOOLEAN NOT NULL,
        acepta_consentimiento BOOLEAN NOT NULL DEFAULT FALSE,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query('CREATE INDEX idx_solicitudes_asesoria_periodo ON solicitudes_asesoria(periodo_id)');
    await queryRunner.query('CREATE INDEX idx_solicitudes_asesoria_profesional ON solicitudes_asesoria(profesional_id)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_asesoria');
  }
}
