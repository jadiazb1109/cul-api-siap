import { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificacionRemisionExterna1815000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('LOCK TABLE paginas IN EXCLUSIVE MODE');
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM paginas WHERE (id = 28 AND ruta IS DISTINCT FROM 'admin/remisiones-ext' AND ruta IS DISTINCT FROM 'admin/remisiones-externas')
          OR (ruta IN ('admin/remisiones-ext', 'admin/remisiones-externas') AND id <> 28)) THEN
          RAISE EXCEPTION 'La página o ruta de remisiones externas pertenece a otra página';
        END IF;
      END $$
    `);
    const paginas: { id: number }[] = await queryRunner.query(`
      INSERT INTO paginas (id, titulo, ruta, descripcion, activo)
      VALUES (28, 'REMISIONES EXTERNAS', 'admin/remisiones-ext', 'Administra las remisiones externas', TRUE)
      ON CONFLICT (id) DO NOTHING RETURNING id
    `);
    if (paginas.length) {
      await queryRunner.query(`
        SELECT setval(pg_get_serial_sequence('paginas', 'id'),
          GREATEST((SELECT MAX(id) FROM paginas), nextval(pg_get_serial_sequence('paginas', 'id'))))
      `);
    }
    await queryRunner.query('ALTER TABLE remisiones_ext_notificaciones ALTER COLUMN correo TYPE VARCHAR(255)');
    await queryRunner.query(`
      ALTER TABLE remisiones_ext_notificaciones ADD COLUMN usuario_id INTEGER
      REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
    `);
    const campo = (titulo: string, variable: string) => `
      <td width="50%" valign="top" style="padding:6px">
        <table role="presentation" width="100%" style="border-collapse:collapse;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px">
          <tr><td style="padding:14px 16px">
            <div style="font-size:11px;font-weight:bold;letter-spacing:.6px;color:#527087;text-transform:uppercase">${titulo}</div>
            <div style="margin-top:7px;font-size:15px;line-height:1.5;color:#233449;white-space:pre-wrap;word-break:break-word">{{${variable}}}</div>
          </td></tr>
        </table>
      </td>`;
    const fila = (a: readonly [string, string], b: readonly [string, string]) => `<tr>${campo(...a)}${campo(...b)}</tr>`;
    const plantilla = `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Remisión externa</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
  <table role="presentation" width="100%" style="max-width:720px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
    <tr><td style="padding:28px 30px;background:#174d78;color:#ffffff">
      <div style="font-size:12px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div>
      <h1 style="margin:10px 0 0;font-size:25px;line-height:1.3">Remisión externa</h1>
    </td></tr>
    <tr><td style="padding:22px">
      <table role="presentation" width="100%" style="border-collapse:collapse">
        ${fila(['Remisión', 'id'], ['Fecha', 'fecha'])}
        ${fila(['EPS', 'eps'], ['Tipo de identificación', 'tipo_identificacion'])}
        ${fila(['Número de identificación', 'numero_identificacion'], ['Lugar de expedición', 'lugar_expedicion_identificacion'])}
        ${fila(['Nombre completo', 'nombre_completo'], ['Correo', 'correo'])}
        ${fila(['Teléfono', 'telefono'], ['Fecha de nacimiento', 'fecha_nacimiento'])}
        ${fila(['Género', 'genero'], ['Nombre del acudiente', 'acudiente_nombre_completo'])}
        ${fila(['Teléfono del acudiente', 'acudiente_telefono'], ['Parentesco del acudiente', 'acudiente_parentesco'])}
        <tr><td colspan="2" style="padding:6px">
          <table role="presentation" width="100%" style="border-collapse:collapse;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px">
            <tr><td style="padding:14px 16px">
              <div style="font-size:11px;font-weight:bold;letter-spacing:.6px;color:#527087;text-transform:uppercase">Motivo</div>
              <div style="margin-top:7px;font-size:15px;line-height:1.5;color:#233449;white-space:pre-wrap;word-break:break-word">{{motivo}}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td colspan="2" style="padding:6px">
          <table role="presentation" width="100%" style="border-collapse:collapse;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px">
            <tr><td style="padding:14px 16px">
              <div style="font-size:11px;font-weight:bold;letter-spacing:.6px;color:#527087;text-transform:uppercase">Descripción del motivo</div>
              <div style="margin-top:7px;font-size:15px;line-height:1.5;color:#233449;white-space:pre-wrap;word-break:break-word">{{motivo_descripcion}}</div>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:16px 30px;background:#f6f9fc;color:#698095;font-size:12px">SIAP · Bienestar Universitario</td></tr>
  </table>
</body>
</html>`;
    await queryRunner.query(
      'INSERT INTO notificaciones (pagina_id, codigo, descripcion, plantilla) VALUES (28, $1, $2, $3)',
      ['remision_externa', 'NOTIFICACIÓN DE REMISIÓN EXTERNA A EPS', plantilla],
    );
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder el historial y la configuración.');
  }
}
