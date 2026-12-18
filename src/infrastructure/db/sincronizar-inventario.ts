import * as bcrypt from 'bcryptjs';
import { EntityManager, QueryRunner } from 'typeorm';
import { PAGINAS_CATALOGO, PERMISOS_CATALOGO, ROL_INICIAL, USUARIO_INICIAL } from './catalogo-permisos';

type EjecutorSql = Pick<EntityManager, 'query'> | Pick<QueryRunner, 'query'>;

async function ajustarSecuencia(ejecutor: EjecutorSql, tabla: 'paginas' | 'usuarios' | 'roles'): Promise<void> {
  await ejecutor.query(`
    SELECT setval(pg_get_serial_sequence('${tabla}', 'id'),
      GREATEST((SELECT MAX(id) FROM ${tabla}), nextval(pg_get_serial_sequence('${tabla}', 'id'))))
  `);
}

export async function sincronizarInventario(ejecutor: EjecutorSql): Promise<void> {
  const ids = new Set(PAGINAS_CATALOGO.map(pagina => pagina.id));
  const rutas = new Set(PAGINAS_CATALOGO.map(pagina => pagina.ruta));
  const claves = new Set(PERMISOS_CATALOGO.map(permiso => `${permiso.pagina_id}:${permiso.codigo}`));
  if (ids.size !== PAGINAS_CATALOGO.length || rutas.size !== PAGINAS_CATALOGO.length ||
      claves.size !== PERMISOS_CATALOGO.length || PERMISOS_CATALOGO.some(permiso => !ids.has(permiso.pagina_id))) {
    throw new Error('El inventario de páginas y permisos contiene duplicados o referencias inválidas.');
  }

  await ejecutor.query('SELECT pg_advisory_xact_lock($1::bigint)', [1746500000000]);
  const paginas = JSON.stringify(PAGINAS_CATALOGO);
  const conflictos: { id: number; ruta: string; id_esperado: number; ruta_esperada: string }[] = await ejecutor.query(`
    SELECT actual.id, actual.ruta, esperado.id AS id_esperado, esperado.ruta AS ruta_esperada
    FROM paginas actual
    JOIN jsonb_to_recordset($1::jsonb) AS esperado(id integer, ruta text)
      ON actual.id = esperado.id OR actual.ruta = esperado.ruta
    WHERE actual.id <> esperado.id OR actual.ruta <> esperado.ruta
    LIMIT 1
  `, [paginas]);
  if (conflictos.length) {
    const conflicto = conflictos[0];
    throw new Error(`Conflicto de página: ${conflicto.id} (${conflicto.ruta}) y ${conflicto.id_esperado} (${conflicto.ruta_esperada}).`);
  }

  const paginasInsertadas: { id: number }[] = await ejecutor.query(`
    INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
    SELECT id, titulo, ruta, descripcion, activo
    FROM jsonb_to_recordset($1::jsonb) AS pagina(id integer, titulo text, ruta text, descripcion text, activo boolean)
    ON CONFLICT (id) DO NOTHING RETURNING id
  `, [paginas]);
  if (paginasInsertadas.length) await ajustarSecuencia(ejecutor, 'paginas');

  await ejecutor.query(`
    INSERT INTO permisos (pagina_id, codigo, descripcion, activo)
    SELECT pagina_id, codigo, descripcion, activo
    FROM jsonb_to_recordset($1::jsonb) AS permiso(pagina_id integer, codigo text, descripcion text, activo boolean)
    ON CONFLICT (pagina_id, codigo) DO UPDATE
      SET descripcion = EXCLUDED.descripcion, activo = EXCLUDED.activo
      WHERE (permisos.descripcion, permisos.activo) IS DISTINCT FROM (EXCLUDED.descripcion, EXCLUDED.activo)
  `, [JSON.stringify(PERMISOS_CATALOGO)]);

  const roles: { id: number; descripcion: string }[] = await ejecutor.query(
    'SELECT id, descripcion FROM roles WHERE id = $1 OR lower(descripcion) = lower($2)',
    [ROL_INICIAL.id, ROL_INICIAL.descripcion],
  );
  if (roles.some(rol => rol.id !== ROL_INICIAL.id || rol.descripcion.toLowerCase() !== ROL_INICIAL.descripcion.toLowerCase())) {
    throw new Error('El rol inicial entra en conflicto con un rol existente.');
  }
  if (!roles.length) {
    await ejecutor.query('INSERT INTO roles (id, descripcion, activo) VALUES ($1, $2, $3)',
      [ROL_INICIAL.id, ROL_INICIAL.descripcion.toUpperCase(), ROL_INICIAL.activo]);
    await ajustarSecuencia(ejecutor, 'roles');
  }

  const usuarios: { id: number; usuario: string }[] = await ejecutor.query(
    'SELECT id, usuario FROM usuarios WHERE id = $1 OR lower(usuario) = lower($2)',
    [USUARIO_INICIAL.id, USUARIO_INICIAL.usuario],
  );
  if (usuarios.some(usuario => usuario.id !== USUARIO_INICIAL.id || usuario.usuario.toLowerCase() !== USUARIO_INICIAL.usuario.toLowerCase())) {
    throw new Error('El usuario inicial entra en conflicto con un usuario existente.');
  }
  if (!usuarios.length) {
    const correoExistente: { id: number }[] = await ejecutor.query(
      'SELECT id FROM usuarios WHERE lower(correo) = lower($1)', [USUARIO_INICIAL.correo],
    );
    if (correoExistente.length) throw new Error('El correo del usuario inicial pertenece a otro usuario.');
    const clave = process.env.SIAP_ADMIN_INITIAL_PASSWORD;
    if (!clave || Array.from(clave).length < 8 || Array.from(clave).length > 72 ||
        Buffer.byteLength(clave, 'utf8') > 72 || !/\p{Lu}/u.test(clave) ||
        !/\p{Ll}/u.test(clave) || !/\p{N}/u.test(clave)) {
      throw new Error('Configure SIAP_ADMIN_INITIAL_PASSWORD con 8 a 72 caracteres, máximo 72 bytes UTF-8, mayúscula, minúscula y número.');
    }
    const hash = await bcrypt.hash(clave, 12);
    await ejecutor.query(`
      INSERT INTO usuarios (id, usuario, nombre, correo, clave, tema_dx, activo)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [USUARIO_INICIAL.id, USUARIO_INICIAL.usuario.toUpperCase(), USUARIO_INICIAL.nombre.toUpperCase(), USUARIO_INICIAL.correo.toUpperCase(),
      hash, USUARIO_INICIAL.tema_dx, USUARIO_INICIAL.activo]);
    await ajustarSecuencia(ejecutor, 'usuarios');
  }

  await ejecutor.query(`
    INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES ($1, $2)
    ON CONFLICT (usuario_id, rol_id) DO NOTHING
  `, [USUARIO_INICIAL.id, ROL_INICIAL.id]);
  await ejecutor.query(`
    INSERT INTO roles_permisos (rol_id, permiso_id)
    SELECT $1, id FROM permisos
    ON CONFLICT (rol_id, permiso_id) DO NOTHING
  `, [ROL_INICIAL.id]);
}
