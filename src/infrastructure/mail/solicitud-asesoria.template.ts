import { escaparHtml } from './html';

export interface CorreoSolicitudAsesoria {
  id: number | string;
  tipo: string;
  poblacion: string;
  nombre: string;
  esRemision: boolean;
}

export function crearCorreoSolicitudAsesoria(datos: CorreoSolicitudAsesoria): { html: string; text: string } {
  const saludo = `Estimado(a) ${datos.poblacion} ${datos.nombre}`;
  const saludoHtml = `Estimado(a) ${escaparHtml(datos.poblacion)} <strong>${escaparHtml(datos.nombre)}</strong>`;
  const remision = '¡Remisión recibida con éxito!\n\nGracias por tu compromiso con el bienestar de nuestra comunidad institucional. El equipo de Bienestar Universitario gestionará esta solicitud de manera oportuna.';
  const parrafos = [
    'Queremos informarte que hemos recibido satisfactoriamente tu solicitud de asesoría psicológica. Agradecemos la confianza que depositas en nosotros al dar este importante paso hacia el cuidado de tu bienestar emocional, personal y académico.',
    'Desde Bienestar Universitario reafirmamos nuestro compromiso de brindarte un acompañamiento cercano, respetuoso y confidencial. En el menor tiempo posible nos estaremos comunicando contigo para coordinar la fecha y hora de tu cita.',
    'Recuerda que no estás solo(a). Cuentas con un equipo de profesionales dispuesto a escucharte, orientarte y brindarte el apoyo que necesites, siempre con respeto, empatía y absoluta confidencialidad.',
  ];
  const frase = '"Cuidar de ti también es parte de construir un mejor presente y un mejor futuro." 💙';
  const contenidoHtml = datos.esRemision
    ? `<p style="line-height:1.6;margin:0 0 20px;text-align:center"><strong>¡Remisión recibida con éxito!</strong></p>
      <p style="line-height:1.6;margin:0 0 20px;text-align:justify">Gracias por tu compromiso con el bienestar de nuestra comunidad institucional. El equipo de Bienestar Universitario gestionará esta solicitud de manera oportuna.</p>`
    : `${parrafos.map(parrafo => `<p style="line-height:1.6;margin:0 0 20px;text-align:justify">${parrafo}</p>`).join('\n')}
      <p style="line-height:1.6;margin:24px 0;text-align:center"><strong>${frase}</strong></p>`;

  return {
    text: `SOLICITUD # ${datos.id}\n\n${saludo}\n\n${datos.esRemision ? remision : `${parrafos.join('\n\n')}\n\n${frase}`}\n\nCordialmente,\n\nBienestar Universitario\nCorporación Universitaria Latinoamericana – CUL\n\nBienestar Universitario © CUL.`,
    html: `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Confirmación de solicitud</title></head>
<body style="margin:0;padding:24px 12px;background:#eef3f8;font-family:Arial,sans-serif;color:#233449">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
    <tr><td style="padding:30px;background:#174d78;color:#ffffff">
      <div style="font-size:13px;font-weight:bold;letter-spacing:1px">BIENESTAR UNIVERSITARIO</div>
      <h1 style="margin:12px 0 0;font-size:28px">SOLICITUD # ${datos.id}</h1>
    </td></tr>
    <tr><td style="padding:30px">
      <p style="font-size:17px;line-height:1.6;margin:0 0 20px">${saludoHtml}</p>
      ${contenidoHtml}
      <p style="line-height:1.6;margin:24px 0 0">Cordialmente,</p>
      <p style="line-height:1.6;margin:16px 0 0">Bienestar Universitario<br>Corporación Universitaria Latinoamericana – CUL</p>
    </td></tr>
    <tr><td style="padding:18px 30px;background:#f6f9fc;color:#698095;font-size:12px">Bienestar Universitario &copy; CUL.</td></tr>
  </table>
</body>
</html>`,
  };
}
