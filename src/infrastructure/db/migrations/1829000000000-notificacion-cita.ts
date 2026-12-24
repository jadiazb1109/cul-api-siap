import { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificacionCita1829000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const plantilla = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cita SIAP</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
<table role="presentation" width="100%" style="max-width:640px;margin:auto;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="padding:28px 30px;background:#174d78;color:#fff"><div style="font-size:12px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div><h1 style="margin:10px 0 0;font-size:25px">{{evento}}</h1></td></tr>
<tr><td style="padding:28px 30px"><p style="font-size:16px;line-height:1.6">Información de la cita de <strong>{{solicitante}}</strong>:</p>
<table role="presentation" width="100%" style="border-collapse:collapse;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px">
<tr><td style="padding:16px"><div style="font-size:12px;color:#527087;font-weight:bold">INICIO</div><div style="margin-top:7px;font-size:16px">{{fecha_inicio}}</div></td><td style="padding:16px"><div style="font-size:12px;color:#527087;font-weight:bold">FIN</div><div style="margin-top:7px;font-size:16px">{{fecha_fin}}</div></td></tr>
<tr><td colspan="2" style="padding:16px;border-top:1px solid #d5e5f1"><div style="font-size:12px;color:#527087;font-weight:bold">PROFESIONAL</div><div style="margin-top:7px;font-size:16px">{{profesional}}</div></td></tr></table>
</td></tr><tr><td style="padding:16px 30px;background:#f6f9fc;color:#698095;font-size:12px">SIAP · Bienestar Universitario</td></tr></table></body></html>`;
    await queryRunner.query(
      'INSERT INTO notificaciones (pagina_id, codigo, descripcion, plantilla) VALUES (11, $1, $2, $3)',
      ['cita', 'CITA AGENDADA O REPROGRAMADA', plantilla],
    );
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la configuración de la notificación.');
  }
}
