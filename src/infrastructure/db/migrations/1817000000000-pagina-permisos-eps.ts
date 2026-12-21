import { MigrationInterface, QueryRunner } from 'typeorm';

export class PaginaPermisosEps1817000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE paginas, permisos, roles_permisos IN EXCLUSIVE MODE');
    const conflictos: { id: number; ruta: string }[] = await queryRunner.query(`
      SELECT id, ruta FROM paginas
      WHERE (id = 30 AND ruta <> 'admin/eps') OR (ruta = 'admin/eps' AND id <> 30)
    `);
    if (conflictos.length) throw new Error('La página o ruta de EPS pertenece a otra página.');
    const paginas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES (30, 'EPS', 'admin/eps', 'Administra las EPS', TRUE)
      ON CONFLICT (id) DO NOTHING RETURNING id
    `);
    if (paginas.length) {
      await queryRunner.query(`
        SELECT setval(pg_get_serial_sequence('paginas', 'id'),
          GREATEST((SELECT MAX(id) FROM paginas), nextval(pg_get_serial_sequence('paginas', 'id'))))
      `);
    }
    await queryRunner.query(`
      UPDATE paginas SET descripcion = 'Administra las remisiones externas'
      WHERE id = 28 AND descripcion = 'Administra las remisiones externas y EPS'
    `);

    for (const accion of ['ver', 'adicionar', 'consultar', 'modificar', 'exportar']) {
      const antiguos: { id: number }[] = await queryRunner.query(
        'SELECT id FROM permisos WHERE pagina_id = 28 AND codigo = $1 FOR UPDATE', [`remisiones_ext_eps:${accion}`],
      );
      const nuevos: { id: number }[] = await queryRunner.query(
        'SELECT id FROM permisos WHERE pagina_id = 30 AND codigo = $1 FOR UPDATE', [`eps:${accion}`],
      );
      if (antiguos.length && !nuevos.length) {
        await queryRunner.query(
          'UPDATE permisos SET pagina_id = 30, codigo = $1 WHERE id = $2', [`eps:${accion}`, antiguos[0].id],
        );
      } else if (antiguos.length && nuevos.length) {
        await queryRunner.query(`
          INSERT INTO roles_permisos (rol_id, permiso_id)
          SELECT rol_id, $1 FROM roles_permisos WHERE permiso_id = $2
          ON CONFLICT (rol_id, permiso_id) DO NOTHING
        `, [nuevos[0].id, antiguos[0].id]);
        await queryRunner.query('DELETE FROM roles_permisos WHERE permiso_id = $1', [antiguos[0].id]);
        await queryRunner.query('DELETE FROM permisos WHERE id = $1', [antiguos[0].id]);
      }
    }
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin afectar las asignaciones de permisos.');
  }
}
