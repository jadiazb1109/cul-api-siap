import { randomUUID } from 'crypto';
import { constants, promises as fs } from 'fs';
import * as path from 'path';
import { MigrationInterface, QueryRunner } from 'typeorm';

type DocumentoAnterior = {
  id: number;
  propietario_id: number;
  ruta: string;
  nombre_generado: string;
};

export class UnificarDocumentos1802000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE solicitudes_documentos, expedientes_documentos IN ACCESS EXCLUSIVE MODE');
    await queryRunner.query(`
      CREATE TABLE documentos (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        tipo_id INTEGER NOT NULL REFERENCES m_tipos_documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        descripcion VARCHAR(500) NOT NULL,
        nombre_cargado VARCHAR(500) NOT NULL,
        nombre_generado VARCHAR(500) NOT NULL UNIQUE,
        activo BOOLEAN NOT NULL DEFAULT TRUE,
        usuario_id INTEGER REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const raiz = path.resolve(process.env.DOCUMENTOS_DIR || path.join(process.cwd(), 'documentos'));
    await fs.mkdir(raiz, { recursive: true, mode: 0o700 });
    for (const { tabla, tipo, propietario } of [
      { tabla: 'solicitudes_documentos', tipo: 'solicitudes', propietario: 'solicitud_id' },
      { tabla: 'expedientes_documentos', tipo: 'expedientes', propietario: 'expediente_id' },
    ]) {
      await queryRunner.query(`ALTER TABLE ${tabla} ADD COLUMN documento_id INTEGER REFERENCES documentos(id) ON UPDATE CASCADE ON DELETE RESTRICT`);
      const anteriores: DocumentoAnterior[] = await queryRunner.query(`
        SELECT id, ${propietario} AS propietario_id, ruta, nombre_generado FROM ${tabla} ORDER BY id
      `);
      for (const anterior of anteriores) {
        const nombre = anterior.nombre_generado;
        const rutaActual = path.posix.join(tipo, String(anterior.propietario_id), nombre);
        const rutaAnterior = path.posix.join(String(anterior.propietario_id), nombre);
        if (!/^[0-9a-f-]{36}\.[a-z]+$/i.test(nombre) ||
            (anterior.ruta !== rutaActual && !(tipo === 'solicitudes' && anterior.ruta === rutaAnterior))) {
          throw new Error(`Ruta inválida al migrar ${tabla}, registro ${anterior.id}.`);
        }
        const origen = path.join(raiz, ...anterior.ruta.split('/'));
        let generado = nombre;
        for (;;) {
          try {
            await fs.copyFile(origen, path.join(raiz, generado), constants.COPYFILE_EXCL);
            break;
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
            generado = randomUUID() + path.extname(nombre).toLowerCase();
          }
        }
        const [documento]: { id: number }[] = await queryRunner.query(`
          INSERT INTO documentos (fecha, tipo_id, descripcion, nombre_cargado, nombre_generado,
            activo, usuario_id, created_at, updated_at)
          SELECT fecha, tipo_id, descripcion, nombre_cargado, $1, activo, usuario_id, created_at, updated_at
          FROM ${tabla} WHERE id = $2 RETURNING id
        `, [generado, anterior.id]);
        await queryRunner.query(`UPDATE ${tabla} SET documento_id = $1 WHERE id = $2`, [documento.id, anterior.id]);
      }
      await queryRunner.query(`
        ALTER TABLE ${tabla}
          ALTER COLUMN documento_id SET NOT NULL,
          DROP COLUMN fecha, DROP COLUMN tipo_id, DROP COLUMN descripcion, DROP COLUMN ruta,
          DROP COLUMN nombre_cargado, DROP COLUMN nombre_generado, DROP COLUMN activo,
          DROP COLUMN usuario_id, DROP COLUMN created_at, DROP COLUMN updated_at
      `);
      await queryRunner.query(`CREATE UNIQUE INDEX uq_${tabla}_documento ON ${tabla} (${propietario}, documento_id)`);
    }
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder datos de documentos.');
  }
}
