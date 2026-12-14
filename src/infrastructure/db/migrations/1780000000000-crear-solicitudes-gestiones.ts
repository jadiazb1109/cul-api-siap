import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSolicitudesGestiones1780000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE solicitudes_gestiones (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL,
        tipo_id INTEGER NOT NULL REFERENCES m_gestiones_tipos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_contacto_id INTEGER NOT NULL REFERENCES m_gestiones_tipos_contacto(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        resultado_id INTEGER NOT NULL REFERENCES m_gestiones_resultados(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        medio VARCHAR(100),
        agendo_cita BOOLEAN NOT NULL DEFAULT FALSE,
        solicitud_id INTEGER NOT NULL REFERENCES solicitudes_asesoria(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        cita_id INTEGER,
        gestion TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_solicitudes_gestiones_solicitud ON solicitudes_gestiones(solicitud_id, fecha, id)');
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
      VALUES
        (11, 'solicitudes_gestiones:ver', 'Permite ver el boton de gestiones de la solicitud', TRUE),
        (11, 'solicitudes_gestiones:adicionar', 'Permite adicionar una gestion a la solicitud', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_gestiones');
  }
}
