import { MigrationInterface, QueryRunner } from 'typeorm';
import { datosPruebasAdicionales } from '../datos-pruebas-adicionales';

const tablas = [
  {
    nombre: 'psi_pruebas',
    campos: ['id', 'nombre', 'descripcion', 'instrucciones', 'interpretacion', 'activo'],
    tipos: 'id integer, nombre varchar, descripcion varchar, instrucciones varchar, interpretacion varchar, activo boolean',
    clave: ['id'],
  },
  {
    nombre: 'psi_pruebas_preguntas',
    campos: ['id', 'prueba_id', 'tipo_id', 'orden', 'pregunta', 'activo'],
    tipos: 'id integer, prueba_id integer, tipo_id integer, orden numeric, pregunta varchar, activo boolean',
    clave: ['id'],
  },
  {
    nombre: 'psi_pruebas_preguntas_respuestas',
    campos: ['id', 'pregunta_id', 'orden', 'respuesta', 'descripcion', 'valor', 'activo'],
    tipos: 'id integer, pregunta_id integer, orden numeric, respuesta varchar, descripcion varchar, valor varchar, activo boolean',
    clave: ['id'],
  },
  {
    nombre: 'psi_pruebas_escalas',
    campos: ['id', 'prueba_id', 'nombre', 'orden', 'maximo', 'valor_maximo'],
    tipos: 'id integer, prueba_id integer, nombre varchar, orden integer, maximo integer, valor_maximo integer',
    clave: ['id'],
  },
  {
    nombre: 'psi_pruebas_escalas_preguntas',
    campos: ['escala_id', 'pregunta_id'],
    tipos: 'escala_id integer, pregunta_id integer',
    clave: ['escala_id', 'pregunta_id'],
  },
  {
    nombre: 'psi_pruebas_escalas_rangos',
    campos: ['escala_id', 'nombre', 'minimo', 'maximo'],
    tipos: 'escala_id integer, nombre varchar, minimo integer, maximo integer',
    clave: ['escala_id', 'minimo'],
  },
];

export class DatosInicialesPruebasAdicionales1804000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`LOCK TABLE ${tablas.map(tabla => tabla.nombre).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
    for (const tabla of tablas) {
      const datos = JSON.stringify(datosPruebasAdicionales[tabla.nombre]);
      const columnas = tabla.campos.join(', ');
      const existentes = tabla.campos.map(campo => `actual.${campo}`).join(', ');
      const iniciales = tabla.campos.map(campo => `semilla.${campo}`).join(', ');
      const enlace = tabla.clave.map(campo => `actual.${campo} = semilla.${campo}`).join(' AND ');
      const conflictos: object[] = await queryRunner.query(`
        SELECT 1 FROM ${tabla.nombre} actual
        JOIN jsonb_to_recordset($1::jsonb) AS semilla (${tabla.tipos}) ON ${enlace}
        WHERE ROW(${existentes}) IS DISTINCT FROM ROW(${iniciales})
        LIMIT 1
      `, [datos]);
      if (conflictos.length) {
        throw new Error(`Los datos existentes de ${tabla.nombre} difieren de los datos iniciales.`);
      }
      await queryRunner.query(`
        INSERT INTO ${tabla.nombre} (${columnas})
        SELECT ${iniciales} FROM jsonb_to_recordset($1::jsonb) AS semilla (${tabla.tipos})
        ON CONFLICT (${tabla.clave.join(', ')}) DO NOTHING
      `, [datos]);
      if (tabla.clave.length === 1 && tabla.clave[0] === 'id') {
        await queryRunner.query(`
          SELECT setval(
            pg_get_serial_sequence($1, 'id'),
            GREATEST(COALESCE((SELECT MAX(id) FROM ${tabla.nombre}), 1),
                     COALESCE(pg_sequence_last_value(pg_get_serial_sequence($1, 'id')::regclass), 1)),
            true
          )
        `, [tabla.nombre]);
      }
    }
  }

  async down(): Promise<void> {
    // Los datos pueden tener referencias y no se eliminan automáticamente.
  }
}
