import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearPermisos1745000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE permisos (
        id SERIAL PRIMARY KEY,
        pagina_id INTEGER NOT NULL,
        codigo VARCHAR(100) NOT NULL,
        descripcion VARCHAR(255) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        CONSTRAINT fk_permisos_pagina
          FOREIGN KEY (pagina_id) REFERENCES paginas(id)
          ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT uq_permisos_pagina_codigo UNIQUE (pagina_id, codigo)
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_permisos_pagina ON permisos(pagina_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('permisos');
  }
}
