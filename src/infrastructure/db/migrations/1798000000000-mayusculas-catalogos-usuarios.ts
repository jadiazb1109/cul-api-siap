import { MigrationInterface, QueryRunner } from 'typeorm';

export class MayusculasCatalogosUsuarios1798000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const tablas = [
      'roles', 'm_periodos', 'm_tipos_identificacion', 'm_tipos_solicitud', 'm_tipos_remision',
      'm_tipos_documentos', 'm_poblaciones', 'm_programas', 'm_departamentos', 'm_prioridades',
      'm_cargos', 'm_estados_civil', 'm_generos', 'm_motivos_solicitud', 'm_estados_solicitud',
      'm_estados_cita', 'm_estados_expediente', 'm_gestiones_tipos', 'm_gestiones_tipos_contacto',
      'm_gestiones_resultados',
    ];
    const unicos: [string, string][] = [
      ['roles', 'descripcion'], ['m_tipos_identificacion', 'descripcion'],
      ['m_tipos_identificacion', 'abreviatura'], ['m_tipos_solicitud', 'descripcion'],
      ['m_tipos_remision', 'descripcion'], ['m_programas', 'descripcion'],
      ['m_departamentos', 'descripcion'], ['usuarios', 'usuario'], ['usuarios', 'correo'],
    ];
    for (const [tabla, campo] of unicos) {
      const [duplicados]: { existe: boolean }[] = await queryRunner.query(`
        SELECT EXISTS (
          SELECT 1 FROM "${tabla}" WHERE "${campo}" IS NOT NULL
          GROUP BY UPPER("${campo}") HAVING COUNT(*) > 1
        ) AS existe
      `);
      if (duplicados.existe) {
        throw new Error(`No se puede convertir ${tabla}.${campo} a mayúsculas: existen valores duplicados.`);
      }
    }
    for (const tabla of tablas) {
      await queryRunner.query(`UPDATE "${tabla}" SET descripcion = UPPER(descripcion)
        WHERE descripcion IS DISTINCT FROM UPPER(descripcion)`);
    }
    await queryRunner.query(`UPDATE m_tipos_identificacion SET abreviatura = UPPER(abreviatura)
      WHERE abreviatura IS DISTINCT FROM UPPER(abreviatura)`);
    await queryRunner.query(`UPDATE usuarios SET usuario = UPPER(usuario), nombre = UPPER(nombre), correo = UPPER(correo)
      WHERE usuario IS DISTINCT FROM UPPER(usuario) OR nombre IS DISTINCT FROM UPPER(nombre)
        OR correo IS DISTINCT FROM UPPER(correo)`);
  }

  async down(): Promise<void> {
    throw new Error('No es posible restaurar automáticamente las mayúsculas y minúsculas originales.');
  }
}
