import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReorganizarRespuestasPruebas1796000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE solicitudes_psi_pruebas IN ACCESS EXCLUSIVE MODE');
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1
          FROM solicitudes_psi_pruebas r
          JOIN psi_pruebas_preguntas_respuestas o ON o.id = r.respuesta_id
          LEFT JOIN psi_pruebas_preguntas p ON p.id = o.pregunta_id
          WHERE p.prueba_id IS DISTINCT FROM r.pruebas_id
        ) OR EXISTS (
          SELECT 1
          FROM solicitudes_psi_pruebas r
          JOIN psi_pruebas_preguntas_respuestas o ON o.id = r.respuesta_id
          GROUP BY r.solicitud_id, r.pruebas_id, r.periodo_id, o.pregunta_id
          HAVING COUNT(*) > 1
        ) THEN
          RAISE EXCEPTION 'No se pueden agrupar las respuestas: hay pruebas inconsistentes o preguntas repetidas.';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      CREATE TABLE psi_respuestas_pruebas (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        periodo_id INTEGER NOT NULL REFERENCES m_periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        prueba_id INTEGER NOT NULL REFERENCES psi_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        usuario_id INTEGER REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        activo BOOLEAN NOT NULL DEFAULT TRUE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE solicitudes_psi_respuestas_pruebas (
        id SERIAL PRIMARY KEY,
        solicitud_id INTEGER NOT NULL REFERENCES solicitudes_asesorias(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        respuesta_id INTEGER NOT NULL REFERENCES psi_respuestas_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        UNIQUE (solicitud_id, respuesta_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_respuestas_pruebas_preguntas (
        id SERIAL PRIMARY KEY,
        respuesta_prueba_id INTEGER NOT NULL REFERENCES psi_respuestas_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        respuesta_id INTEGER NOT NULL REFERENCES psi_pruebas_preguntas_respuestas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        valor VARCHAR
      )
    `);
    await queryRunner.query(`
      CREATE TEMP TABLE migracion_respuestas_pruebas ON COMMIT DROP AS
      SELECT nextval(pg_get_serial_sequence('psi_respuestas_pruebas', 'id'))::integer AS id,
        r.solicitud_id, r.pruebas_id, r.periodo_id, s.fecha
      FROM solicitudes_psi_pruebas r
      JOIN solicitudes_asesorias s ON s.id = r.solicitud_id
      GROUP BY r.solicitud_id, r.pruebas_id, r.periodo_id, s.fecha
    `);
    await queryRunner.query(`
      INSERT INTO psi_respuestas_pruebas (id, fecha, periodo_id, prueba_id, usuario_id)
      SELECT id, fecha, periodo_id, pruebas_id, NULL FROM migracion_respuestas_pruebas
    `);
    await queryRunner.query(`
      INSERT INTO solicitudes_psi_respuestas_pruebas (solicitud_id, respuesta_id)
      SELECT solicitud_id, id FROM migracion_respuestas_pruebas
    `);
    await queryRunner.query(`
      INSERT INTO psi_respuestas_pruebas_preguntas (respuesta_prueba_id, respuesta_id, valor)
      SELECT m.id, r.respuesta_id, r.valor
      FROM solicitudes_psi_pruebas r
      JOIN migracion_respuestas_pruebas m ON m.solicitud_id = r.solicitud_id
        AND m.pruebas_id = r.pruebas_id AND m.periodo_id = r.periodo_id
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          (SELECT solicitud_id, periodo_id, pruebas_id, respuesta_id, valor FROM solicitudes_psi_pruebas
           EXCEPT ALL
           SELECT s.solicitud_id, p.periodo_id, p.prueba_id, d.respuesta_id, d.valor
           FROM solicitudes_psi_respuestas_pruebas s
           JOIN psi_respuestas_pruebas p ON p.id = s.respuesta_id
           JOIN psi_respuestas_pruebas_preguntas d ON d.respuesta_prueba_id = p.id)
          UNION ALL
          (SELECT s.solicitud_id, p.periodo_id, p.prueba_id, d.respuesta_id, d.valor
           FROM solicitudes_psi_respuestas_pruebas s
           JOIN psi_respuestas_pruebas p ON p.id = s.respuesta_id
           JOIN psi_respuestas_pruebas_preguntas d ON d.respuesta_prueba_id = p.id
           EXCEPT ALL
           SELECT solicitud_id, periodo_id, pruebas_id, respuesta_id, valor FROM solicitudes_psi_pruebas)
        ) THEN
          RAISE EXCEPTION 'No se pudieron verificar todas las respuestas migradas.';
        END IF;
      END $$
    `);
    await queryRunner.query('DROP TABLE solicitudes_psi_pruebas');
    await queryRunner.query('DROP FUNCTION solicitudes_psi_pruebas_asignar_periodo()');
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder datos de las nuevas tablas.');
  }
}
