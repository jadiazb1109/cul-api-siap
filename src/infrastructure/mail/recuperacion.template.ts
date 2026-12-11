export function crearCorreoRecuperacion(codigo: string): { html: string; text: string } {
  if (!/^[0-9]{6}$/.test(codigo)) throw new Error('Código de recuperación inválido');
  return {
    text: `Recuperación de contraseña SIAP\n\nTu código de seguridad es: ${codigo}\n\nEl código vence en 15 minutos. No lo compartas con nadie.\nSi no solicitaste recuperar tu contraseña, ignora este correo.\n\nBienestar Universitario`,
    html: `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Recuperación de contraseña</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
    <tr><td style="padding:30px;background:#174d78;color:#ffffff"><div style="font-size:13px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div><h1 style="margin:12px 0 0;font-size:28px">Recuperación de contraseña</h1></td></tr>
    <tr><td style="padding:30px">
      <p style="line-height:1.6;margin:0 0 20px">Utiliza este código de seguridad para restablecer tu contraseña de SIAP:</p>
      <p style="padding:20px;text-align:center;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px;font-size:30px;font-weight:bold;letter-spacing:8px">${codigo}</p>
      <p style="line-height:1.6;color:#52677b">El código vence en 15 minutos. No lo compartas con nadie.</p>
      <p style="line-height:1.6;color:#52677b">Si no solicitaste recuperar tu contraseña, ignora este correo.</p>
    </td></tr>
    <tr><td style="padding:18px 30px;background:#f6f9fc;color:#698095;font-size:12px">SIAP · Bienestar Universitario</td></tr>
  </table>
</body>
</html>`,
  };
}
