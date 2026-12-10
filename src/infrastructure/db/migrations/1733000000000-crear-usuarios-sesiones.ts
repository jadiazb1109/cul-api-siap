import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearUsuariosSesiones1733000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE usuarios_sesiones (
        id SERIAL PRIMARY KEY,
        id_usuario INTEGER NOT NULL,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        ip VARCHAR(255) NOT NULL,
        token VARCHAR(500) NOT NULL,
        CONSTRAINT fk_usuarios_sesiones_usuario FOREIGN KEY (id_usuario)
          REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_usuarios_sesiones_id_usuario ON usuarios_sesiones(id_usuario)`);
    await queryRunner.query(`CREATE INDEX idx_usuarios_sesiones_fecha ON usuarios_sesiones(fecha)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('usuarios_sesiones');
  }
}
