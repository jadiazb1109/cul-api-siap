import { MigrationInterface, QueryRunner } from 'typeorm';

export class PermisoEliminarGestion1782000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
      VALUES (11, 'solicitudes_gestiones:eliminar', 'Permite eliminar una gestion a la solicitud', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(): Promise<void> {
    // Conserva el permiso y sus posibles asignaciones preexistentes.
  }
}
