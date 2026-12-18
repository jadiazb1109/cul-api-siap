import { escaparHtml } from './html';

export function crearCorreoTestPendiente(solicitante: string, prueba: string, enlace: string): { html: string; text: string } {
  return {
    text: `Hola, ${solicitante}:\n\nTe han solicitado realizar el test ${prueba} en SIAP. Para leer las instrucciones y responderlo, abre el siguiente enlace:\n\n${enlace}\n\nEl enlace es personal, tiene una vigencia de 24 horas y solo puede utilizarse una vez. No lo compartas.\n\nCordialmente,\nBienestar Universitario`,
    html: `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Test pendiente - SIAP</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
    <tr><td style="padding:30px;background:#174d78;color:#ffffff">
      <div style="font-size:13px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div>
      <h1 style="margin:12px 0 0;font-size:28px">Test pendiente por aplicar</h1>
    </td></tr>
    <tr><td style="padding:30px">
      <p style="font-size:17px;margin:0 0 16px">Hola, <strong>${escaparHtml(solicitante)}</strong>:</p>
      <p style="line-height:1.6;margin:0 0 20px">Te han solicitado realizar el test <strong>${escaparHtml(prueba)}</strong> en SIAP.</p>
      <p style="line-height:1.6;margin:0 0 20px">Para leer las instrucciones y responderlo, abre el siguiente enlace:</p>
      <p style="margin:0 0 24px"><a href="${escaparHtml(enlace)}" style="color:#174d78;font-weight:bold">Responder test</a></p>
      <p style="line-height:1.6;margin:0 0 24px;color:#52677b;font-size:14px">El enlace es personal, tiene una vigencia de 24 horas y solo puede utilizarse una vez. No lo compartas.</p>
      <p style="line-height:1.6;margin:0">Cordialmente,<br>Bienestar Universitario</p>
    </td></tr>
    <tr><td style="padding:18px 30px;background:#f6f9fc;color:#698095;font-size:12px">SIAP · Bienestar Universitario</td></tr>
  </table>
</body></html>`,
  };
}
