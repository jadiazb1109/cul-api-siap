import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearSeguimientosCitas1787000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE solicitudes_citas_seguimientos (
        id SERIAL PRIMARY KEY,
        cita_id INTEGER NOT NULL REFERENCES solicitudes_citas(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        descripcion TEXT NOT NULL CHECK (length(btrim(descripcion)) > 0),
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query('CREATE INDEX idx_citas_seguimientos_cita ON solicitudes_citas_seguimientos(cita_id, fecha, id)');
    await queryRunner.query(`
      INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
      VALUES (11, 'solicitudes_citas:gestion', 'Permite adicionar una gestion a la cita', TRUE)
      ON CONFLICT (pagina_id, codigo) DO NOTHING
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('solicitudes_citas_seguimientos');
  }
}
