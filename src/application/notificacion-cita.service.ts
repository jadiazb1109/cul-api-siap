import { Injectable, Logger } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { CorreoService } from '../infrastructure/mail/correo.service';

type DatosNotificacionCita = {
  solicitante: string;
  correo_persona: string | null;
  correo_profesional: string | null;
  profesional: string;
  fecha_inicio: string;
  fecha_fin: string;
  evento: string;
};

@Injectable()
export class NotificacionCitaService {
  constructor(private readonly correo: CorreoService) {}

  async preparar(manager: EntityManager, id: number, evento: 'creada' | 'reprogramada'): Promise<DatosNotificacionCita> {
    const filas: Omit<DatosNotificacionCita, 'evento'>[] = await manager.query(`
      SELECT COALESCE(s.nombre_completo, e.nombre_completo) AS solicitante,
        COALESCE(s.correo, e.correo) AS correo_persona, u.correo AS correo_profesional,
        u.nombre AS profesional,
        to_char(c.fecha_inicio, 'DD/MM/YYYY HH24:MI') AS fecha_inicio,
        to_char(c.fecha_fin, 'DD/MM/YYYY HH24:MI') AS fecha_fin
      FROM citas c
      JOIN profesionales p ON p.id = c.profesional_id
      JOIN usuarios u ON u.id = p.usuario_id
      LEFT JOIN solicitudes_gestiones sg ON sg.gestion_id = c.gestion_id
      LEFT JOIN solicitudes_asesorias s ON s.id = sg.solicitud_id
      LEFT JOIN expedientes_gestiones eg ON eg.gestion_id = c.gestion_id
      LEFT JOIN expedientes e ON e.id = eg.expediente_id
      WHERE c.id = $1
    `, [id]);
    if (!filas[0]) throw new Error('No se pudieron obtener los datos de la cita para la notificación.');
    return { ...filas[0], evento: evento === 'creada' ? 'Cita agendada' : 'Cita reprogramada' };
  }

  async enviar(datos: DatosNotificacionCita): Promise<'enviado' | 'desactivado' | 'error'> {
    const direcciones = [datos.correo_persona, datos.correo_profesional].map(correo => correo?.trim() || '');
    const destinatarios = [...new Map(direcciones.filter(Boolean).map(correo => [correo.toLowerCase(), correo])).values()];
    try {
      const plantilla = await this.correo.cargarNotificacionCita();
      if (!plantilla) return 'desactivado';
      if (!destinatarios.length) {
        Logger.warn('No hay destinatarios para la notificación de cita.', NotificacionCitaService.name);
        return 'error';
      }
      const inicio = /^(\d{2}\/\d{2}\/\d{4}) (\d{2}:\d{2})$/.exec(datos.fecha_inicio);
      const fin = /^(\d{2}\/\d{2}\/\d{4}) (\d{2}:\d{2})$/.exec(datos.fecha_fin);
      if (!inicio || !fin) throw new Error('El horario de la cita no tiene el formato esperado.');
      await this.correo.enviarCita(destinatarios, {
        evento: datos.evento, solicitante: datos.solicitante, profesional: datos.profesional,
        fecha_inicio: datos.fecha_inicio, fecha_fin: datos.fecha_fin,
        fecha_cita: inicio[1] === fin[1] ? inicio[1] : `${inicio[1]} - ${fin[1]}`,
        hora_inicio: inicio[2], hora_fin: fin[2],
      }, plantilla);
      if (direcciones.some(correo => !correo)) {
        Logger.warn('No se pudo notificar a todos los destinatarios de la cita.', NotificacionCitaService.name);
        return 'error';
      }
      return 'enviado';
    } catch (error) {
      const codigo = error !== null && typeof error === 'object' && 'code' in error
        && typeof error.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code)
        ? ` (${error.code})` : '';
      Logger.error(`Falló la notificación de cita${codigo}.`, NotificacionCitaService.name);
      return 'error';
    }
  }
}
