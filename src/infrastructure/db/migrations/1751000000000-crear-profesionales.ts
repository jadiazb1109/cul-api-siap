import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearProfesionales1751000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE profesionales (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL,
        cargo_id INTEGER NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT uq_profesionales_usuario UNIQUE (usuario_id),
        CONSTRAINT fk_profesionales_usuario FOREIGN KEY (usuario_id)
          REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT fk_profesionales_cargo FOREIGN KEY (cargo_id)
          REFERENCES m_cargos(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_profesionales_cargo ON profesionales(cargo_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('profesionales');
  }
}
