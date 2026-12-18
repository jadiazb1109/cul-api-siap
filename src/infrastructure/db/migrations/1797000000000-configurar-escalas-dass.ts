import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConfigurarEscalasDass1797000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE psi_pruebas_escalas (
        id SERIAL PRIMARY KEY,
        prueba_id INTEGER NOT NULL REFERENCES psi_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        nombre VARCHAR(100) NOT NULL,
        orden INTEGER NOT NULL,
        maximo INTEGER NOT NULL CHECK (maximo > 0),
        valor_maximo INTEGER NOT NULL CHECK (valor_maximo > 0),
        UNIQUE (prueba_id, nombre),
        UNIQUE (prueba_id, orden)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_pruebas_escalas_preguntas (
        escala_id INTEGER NOT NULL REFERENCES psi_pruebas_escalas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        pregunta_id INTEGER NOT NULL REFERENCES psi_pruebas_preguntas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        PRIMARY KEY (escala_id, pregunta_id),
        UNIQUE (pregunta_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_pruebas_escalas_rangos (
        escala_id INTEGER NOT NULL REFERENCES psi_pruebas_escalas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        nombre VARCHAR(100) NOT NULL,
        minimo INTEGER NOT NULL CHECK (minimo >= 0),
        maximo INTEGER NOT NULL CHECK (maximo >= minimo),
        PRIMARY KEY (escala_id, minimo)
      )
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM generate_series(1, 21) item
          LEFT JOIN psi_pruebas_preguntas p ON p.id = item AND p.prueba_id = 1 AND p.orden = item
          WHERE p.id IS NULL
        ) THEN
          RAISE EXCEPTION 'No se pueden configurar las escalas DASS-21: los ítems originales no coinciden.';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      INSERT INTO psi_pruebas_escalas (prueba_id, nombre, orden, maximo, valor_maximo)
      VALUES (1, 'Depresión', 1, 21, 1), (1, 'Ansiedad', 2, 21, 1), (1, 'Estrés', 3, 21, 1)
    `);
    await queryRunner.query(`
      INSERT INTO psi_pruebas_escalas_preguntas (escala_id, pregunta_id)
      SELECT e.id, m.pregunta_id
      FROM psi_pruebas_escalas e
      JOIN (VALUES
        ('Depresión', 3), ('Depresión', 5), ('Depresión', 10), ('Depresión', 13),
        ('Depresión', 16), ('Depresión', 17), ('Depresión', 21),
        ('Ansiedad', 2), ('Ansiedad', 4), ('Ansiedad', 7), ('Ansiedad', 9),
        ('Ansiedad', 15), ('Ansiedad', 19), ('Ansiedad', 20),
        ('Estrés', 1), ('Estrés', 6), ('Estrés', 8), ('Estrés', 11),
        ('Estrés', 12), ('Estrés', 14), ('Estrés', 18)
      ) AS m(nombre, pregunta_id) ON m.nombre = e.nombre
      WHERE e.prueba_id = 1
    `);
    await queryRunner.query(`
      INSERT INTO psi_pruebas_escalas_rangos (escala_id, nombre, minimo, maximo)
      SELECT e.id, r.nivel, r.minimo, r.maximo
      FROM psi_pruebas_escalas e
      JOIN (VALUES
        ('Depresión', 'Normal', 0, 4), ('Depresión', 'Leve', 5, 6),
        ('Depresión', 'Moderado', 7, 10), ('Depresión', 'Severo', 11, 13),
        ('Depresión', 'Extremadamente severo', 14, 21),
        ('Ansiedad', 'Normal', 0, 3), ('Ansiedad', 'Leve', 4, 4),
        ('Ansiedad', 'Moderado', 5, 7), ('Ansiedad', 'Severo', 8, 9),
        ('Ansiedad', 'Extremadamente severo', 10, 21),
        ('Estrés', 'Normal', 0, 7), ('Estrés', 'Leve', 8, 9),
        ('Estrés', 'Moderado', 10, 12), ('Estrés', 'Severo', 13, 16),
        ('Estrés', 'Extremadamente severo', 17, 21)
      ) AS r(escala, nivel, minimo, maximo) ON r.escala = e.nombre
      WHERE e.prueba_id = 1
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('psi_pruebas_escalas_rangos');
    await queryRunner.dropTable('psi_pruebas_escalas_preguntas');
    await queryRunner.dropTable('psi_pruebas_escalas');
  }
}
