import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSolicitudesDocumentos1755000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE solicitudes_documentos (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        tipo_id INTEGER NOT NULL REFERENCES m_tipos_documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        id_solicitud INTEGER NOT NULL REFERENCES solicitudes_asesoria(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        descripcion VARCHAR(500) NOT NULL,
        ruta VARCHAR(500) NOT NULL,
        nombre_cargado VARCHAR(500) NOT NULL,
        nombre_generado VARCHAR(500) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE
      )
    `);
    await queryRunner.query('CREATE INDEX idx_solicitudes_documentos_solicitud ON solicitudes_documentos(id_solicitud)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_documentos');
  }
}
