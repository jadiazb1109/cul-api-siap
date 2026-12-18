import { MigrationInterface, QueryRunner } from 'typeorm';

export class AjustarVariablesSolicitud1809000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const retiradas = new Set([
      'fecha', 'created_at', 'updated_at', 'periodo', 'periodo_id',
      'prioridad', 'prioridad_id', 'motivo', 'motivo_id', 'motivo_descripcion',
      'estado', 'estado_id', 'profesional', 'profesional_id', 'expediente_id',
      'tipo', 'tipo_solicitud_id', 'poblacion_id', 'poblacion_categoria', 'programa_id',
      'departamento_id', 'tipo_identificacion_id', 'acepta_tratamiento_datos', 'activo',
      'acepta_consentimiento',
    ]);
    const registros: { id: number; codigo: string; plantilla: string }[] = await queryRunner.query(`
      SELECT id, codigo, plantilla FROM notificaciones
      WHERE codigo IN ('solicitud_voluntaria', 'solicitud_remision') FOR UPDATE
    `);
    for (const registro of registros) {
      const usadas = [...registro.plantilla.matchAll(/\{\{([^{}]+)\}\}/g)]
        .map(coincidencia => coincidencia[1]).filter(variable => retiradas.has(variable));
      if (usadas.length) {
        throw new Error(`La plantilla ${registro.codigo} usa variables retiradas: ${[...new Set(usadas)].join(', ')}. Retírelas antes de aplicar la migración.`);
      }
    }
    for (const registro of registros) {
      const reemplazo = registro.codigo === 'solicitud_voluntaria' ? '{{nombre_completo}}' : '{{remitente_nombre}}';
      await queryRunner.query('UPDATE notificaciones SET plantilla = replace(plantilla, $1, $2) WHERE id = $3', [
        '{{nombre}}', reemplazo, registro.id,
      ]);
    }
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin alterar las plantillas.');
  }
}
