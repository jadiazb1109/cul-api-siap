import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearRemisionesExternas1811000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE m_motivos_solicitud RENAME TO m_motivos');
    await queryRunner.query(`
      CREATE TABLE remisiones_ext_eps (
        id SERIAL PRIMARY KEY,
        eps VARCHAR(255) NOT NULL,
        contacto VARCHAR(255),
        telefono VARCHAR(255),
        correo VARCHAR(255),
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query(`
      CREATE TABLE remisiones_ext (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        eps_id INTEGER NOT NULL REFERENCES remisiones_ext_eps(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_identificacion_id INTEGER NOT NULL REFERENCES m_tipos_identificacion(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        numero_identificacion VARCHAR(40) NOT NULL,
        lugar_expedicion_identificacion VARCHAR(180),
        nombre_completo VARCHAR(500) NOT NULL,
        correo VARCHAR(160),
        telefono VARCHAR(30),
        fecha_nacimiento DATE,
        genero_id INTEGER REFERENCES m_generos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        acudiente_nombre_completo VARCHAR(500),
        acudiente_telefono VARCHAR(500),
        acudiente_parentesco VARCHAR(500),
        motivo_id INTEGER REFERENCES m_motivos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        motivo_descripcion TEXT,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await queryRunner.query(`
      CREATE TABLE expedientes_remisiones_ext (
        id SERIAL PRIMARY KEY,
        expediente_id INTEGER NOT NULL REFERENCES expedientes(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        remisiones_ext_id INTEGER NOT NULL UNIQUE REFERENCES remisiones_ext(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_expedientes_remisiones_ext_expediente ON expedientes_remisiones_ext(expediente_id)');
    await queryRunner.query(`
      CREATE TABLE remisiones_ext_notificaciones (
        id SERIAL PRIMARY KEY,
        remisiones_ext_id INTEGER NOT NULL REFERENCES remisiones_ext(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        correo VARCHAR(160) NOT NULL
      )
    `);
    await queryRunner.query('CREATE INDEX idx_remisiones_ext_notificaciones_remision ON remisiones_ext_notificaciones(remisiones_ext_id)');
    await queryRunner.query(`
      UPDATE paginas SET titulo = 'MOTIVOS', descripcion = 'Administra los motivos' WHERE id = 17
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder remisiones y sus datos asociados.');
  }
}
