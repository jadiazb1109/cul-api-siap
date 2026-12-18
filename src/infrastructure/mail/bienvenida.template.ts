import { escaparHtml } from './html';

function crearCorreoAcceso(nombre: string, usuario: string, clave: string, enlace: string, restablecida: boolean): { html: string; text: string } {
  const nombreHtml = escaparHtml(nombre);
  const usuarioHtml = escaparHtml(usuario);
  const claveHtml = escaparHtml(clave);
  const titulo = restablecida ? 'Contraseña restablecida' : 'Bienvenido a SIAP';
  const introduccion = restablecida
    ? 'Tu contraseña ha sido restablecida. Estos son tus nuevos datos para ingresar al Sistema Integral de Asesoría Psicológica:'
    : 'Tu cuenta ha sido creada. Estos son tus datos para ingresar al Sistema Integral de Asesoría Psicológica:';
  return {
    text: `Hola, ${nombre}.\n\n${introduccion}\n\nUsuario: ${usuario}\nContraseña: ${clave}\n\nIniciar sesión: ${enlace}\n\nConserva estos datos en un lugar seguro y no los compartas.\n\nDespués de iniciar sesión, cambia tu contraseña.\n\nBienestar Universitario`,
    html: `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo}</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
    <tr><td style="padding:30px;background:#174d78;color:#ffffff">
      <div style="font-size:13px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div>
      <h1 style="margin:12px 0 0;font-size:28px">${titulo}</h1>
    </td></tr>
    <tr><td style="padding:30px">
      <p style="font-size:17px;margin:0 0 16px">Hola, <strong>${nombreHtml}</strong>:</p>
      <p style="line-height:1.6;margin:0 0 24px">${introduccion}</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;background:#f2f7fc;border:1px solid #d5e5f1;border-radius:10px">
        <tr><td style="padding:18px 20px 8px;font-size:13px;color:#527087">USUARIO</td></tr>
        <tr><td style="padding:0 20px 18px;font-size:18px;font-weight:bold;word-break:break-all">${usuarioHtml}</td></tr>
        <tr><td style="padding:0 20px 8px;font-size:13px;color:#527087">CONTRASEÑA</td></tr>
        <tr><td style="padding:0 20px 20px;font-size:18px;font-weight:bold;word-break:break-all">${claveHtml}</td></tr>
      </table>
      <p style="line-height:1.6;margin:24px 0 0"><a href="${escaparHtml(enlace)}" style="color:#174d78;font-weight:bold">Iniciar sesión</a></p>
      <p style="line-height:1.6;margin:24px 0 0;color:#52677b;font-size:14px">Conserva estos datos en un lugar seguro y no los compartas.</p>
      <p style="line-height:1.6;margin:12px 0 0;color:#52677b;font-size:14px">Después de iniciar sesión, cambia tu contraseña.</p>
    </td></tr>
    <tr><td style="padding:18px 30px;background:#f6f9fc;color:#698095;font-size:12px">SIAP · Bienestar Universitario</td></tr>
  </table>
</body>
</html>`,
  };
}

export function crearCorreoBienvenida(nombre: string, usuario: string, clave: string, enlace: string): { html: string; text: string } {
  return crearCorreoAcceso(nombre, usuario, clave, enlace, false);
}

export function crearCorreoRestablecimiento(nombre: string, usuario: string, clave: string, enlace: string): { html: string; text: string } {
  return crearCorreoAcceso(nombre, usuario, clave, enlace, true);
}
