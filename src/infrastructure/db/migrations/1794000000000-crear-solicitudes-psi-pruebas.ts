import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSolicitudesPsiPruebas1794000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE solicitudes_asesoria RENAME TO solicitudes_asesorias');
    await queryRunner.query(`
      CREATE TABLE solicitudes_psi_pruebas (
        id SERIAL PRIMARY KEY,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        solicitud_id INTEGER NOT NULL REFERENCES solicitudes_asesorias(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        pruebas_id INTEGER NOT NULL REFERENCES psi_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        respuesta_id INTEGER NOT NULL REFERENCES psi_pruebas_preguntas_respuestas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        valor VARCHAR
      )
    `);
    await queryRunner.query(`
      CREATE FUNCTION solicitudes_psi_pruebas_asignar_periodo() RETURNS trigger AS $$
      DECLARE
        periodo_actual_id INTEGER;
      BEGIN
        SELECT id INTO periodo_actual_id FROM m_periodos
        WHERE es_actual = TRUE AND activo = TRUE FOR SHARE;
        IF periodo_actual_id IS NULL THEN
          RAISE EXCEPTION 'No existe un período actual activo para registrar la respuesta.'
            USING ERRCODE = '23514';
        END IF;
        IF NEW.periodo_id IS NOT NULL AND NEW.periodo_id <> periodo_actual_id THEN
          RAISE EXCEPTION 'El período de la respuesta debe ser el período actual activo.'
            USING ERRCODE = '23514';
        END IF;
        NEW.periodo_id := periodo_actual_id;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);
    await queryRunner.query(`
      CREATE TRIGGER solicitudes_psi_pruebas_periodo_actual
      BEFORE INSERT ON solicitudes_psi_pruebas
      FOR EACH ROW EXECUTE FUNCTION solicitudes_psi_pruebas_asignar_periodo()
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_psi_pruebas');
    await queryRunner.query('DROP FUNCTION solicitudes_psi_pruebas_asignar_periodo()');
    await queryRunner.query('ALTER TABLE solicitudes_asesorias RENAME TO solicitudes_asesoria');
  }
}
