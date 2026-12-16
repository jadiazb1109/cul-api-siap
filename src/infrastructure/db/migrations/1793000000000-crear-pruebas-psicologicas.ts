import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearPruebasPsicologicas1793000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE m_psi_tipos_pregunta (
        id SERIAL PRIMARY KEY,
        descripcion VARCHAR(255),
        activo BOOLEAN DEFAULT TRUE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_pruebas (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(200),
        descripcion VARCHAR(500),
        instrucciones VARCHAR(1000),
        interpretacion VARCHAR(1000),
        activo BOOLEAN
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_pruebas_preguntas (
        id SERIAL PRIMARY KEY,
        prueba_id INTEGER REFERENCES psi_pruebas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        tipo_id INTEGER REFERENCES m_psi_tipos_pregunta(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        orden DECIMAL,
        pregunta VARCHAR,
        activo BOOLEAN
      )
    `);
    await queryRunner.query(`
      CREATE TABLE psi_pruebas_preguntas_respuestas (
        id SERIAL PRIMARY KEY,
        pregunta_id INTEGER REFERENCES psi_pruebas_preguntas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        orden DECIMAL,
        respuesta VARCHAR,
        descripcion VARCHAR,
        valor VARCHAR,
        activo BOOLEAN
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('psi_pruebas_preguntas_respuestas');
    await queryRunner.dropTable('psi_pruebas_preguntas');
    await queryRunner.dropTable('psi_pruebas');
    await queryRunner.dropTable('m_psi_tipos_pregunta');
  }
}
