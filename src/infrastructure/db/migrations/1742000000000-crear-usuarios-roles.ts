import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearUsuariosRoles1742000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE usuarios_roles (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL,
        rol_id INTEGER NOT NULL,
        CONSTRAINT fk_usuarios_roles_usuario
          FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT fk_usuarios_roles_rol
          FOREIGN KEY (rol_id) REFERENCES roles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT uq_usuarios_roles UNIQUE (usuario_id, rol_id)
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_usuarios_roles_usuario ON usuarios_roles(usuario_id)`);
    await queryRunner.query(`CREATE INDEX idx_usuarios_roles_rol ON usuarios_roles(rol_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('usuarios_roles');
  }
}
