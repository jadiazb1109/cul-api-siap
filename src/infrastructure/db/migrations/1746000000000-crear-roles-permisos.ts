import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearRolesPermisos1746000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE roles_permisos (
        id SERIAL PRIMARY KEY,
        rol_id INTEGER NOT NULL,
        permiso_id INTEGER NOT NULL,
        CONSTRAINT fk_roles_permisos_rol
          FOREIGN KEY (rol_id) REFERENCES roles(id)
          ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT fk_roles_permisos_permiso
          FOREIGN KEY (permiso_id) REFERENCES permisos(id)
          ON UPDATE CASCADE ON DELETE RESTRICT,
        CONSTRAINT uq_roles_permisos UNIQUE (rol_id, permiso_id)
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_roles_permisos_rol ON roles_permisos(rol_id)`);
    await queryRunner.query(`CREATE INDEX idx_roles_permisos_permiso ON roles_permisos(permiso_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('roles_permisos');
  }
}
