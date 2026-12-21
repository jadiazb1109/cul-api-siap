import { BadRequestException, Logger, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { EntityManager } from 'typeorm';
import { CorreoService } from '../infrastructure/mail/correo.service';
import { obtenerOrigenApp } from '../common/app-url';
import { cargarPruebaSolicitud, completarRespuestasPrueba, consultarPruebaSolicitud, RespuestaPrueba, validarNuevaAplicacion } from './prueba-solicitud';
import { OrigenTest } from './resultados-pruebas';

function origenAutorizado(origen: string | undefined): string {
  const host = obtenerOrigenApp();
  if (origen !== host) throw new BadRequestException('El origen desde el que se solicita el correo no está autorizado.');
  return host;
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function enviarInvitacionTest(
  manager: EntityManager, correoService: CorreoService, solicitudId: number, pruebaId: number,
  usuarioId: number, destinatario: string, origen: string | undefined, profesional = false, origenTest: OrigenTest = 'solicitud',
) {
  const host = origenAutorizado(origen);
  const { periodoId, nombreSolicitante } = await validarNuevaAplicacion(manager, solicitudId, pruebaId, usuarioId, profesional, origenTest);
  const prueba = await cargarPruebaSolicitud(manager, pruebaId, true);
  const [registro]: { id: number }[] = await manager.query(`
    INSERT INTO psi_respuestas_pruebas (periodo_id, prueba_id, usuario_id)
    VALUES ($1, $2, $3) RETURNING id
  `, [periodoId, pruebaId, usuarioId]);
  const tabla = origenTest === 'expediente' ? 'expedientes_psi_respuestas_pruebas' : 'solicitudes_psi_respuestas_pruebas';
  const campo = origenTest === 'expediente' ? 'expediente_id' : 'solicitud_id';
  const campoInvitacion = origenTest === 'expediente' ? 'expediente_respuesta_id' : 'solicitud_respuesta_id';
  const [vinculo]: { id: number }[] = await manager.query(
    `INSERT INTO ${tabla} (${campo}, respuesta_id) VALUES ($1, $2) RETURNING id`,
    [solicitudId, registro.id]);
  const token = randomBytes(32).toString('hex');
  await manager.query(`
    INSERT INTO psi_invitaciones_pruebas (respuesta_id, ${campoInvitacion}, token_hash, expira_at, correo_destinatario)
    VALUES ($1, $2, $3, CURRENT_TIMESTAMP + INTERVAL '24 hours', $4)
  `, [registro.id, vinculo.id, hashToken(token), destinatario]);
  const enlace = `${host}/siap/test-pendiente#${token}`;
  let enviada: boolean;
  try {
    enviada = await correoService.enviarTestPendiente(destinatario, nombreSolicitante, prueba.nombre || 'Test', enlace);
  } catch {
    Logger.error('No fue posible enviar una invitación de test.', 'InvitacionTest');
    throw new ServiceUnavailableException('No fue posible enviar el correo. No se creó el test pendiente.');
  }
  if (!enviada) throw new BadRequestException('La notificación del test está inactiva. No se creó el test pendiente.');
  return { id: registro.id };
}

async function invitacionVigente(manager: EntityManager, token: string, bloquear: boolean) {
  const [invitacion]: { id: number; respuesta_id: number; prueba_id: number }[] = await manager.query(`
    SELECT invitacion.id, registro.id AS respuesta_id, registro.prueba_id
    FROM psi_invitaciones_pruebas invitacion
    JOIN psi_respuestas_pruebas registro ON registro.id = invitacion.respuesta_id
    LEFT JOIN solicitudes_psi_respuestas_pruebas enlace
      ON enlace.id = invitacion.solicitud_respuesta_id AND enlace.respuesta_id = registro.id
    LEFT JOIN solicitudes_asesorias solicitud ON solicitud.id = enlace.solicitud_id
    LEFT JOIN expedientes_psi_respuestas_pruebas enlace_expediente
      ON enlace_expediente.id = invitacion.expediente_respuesta_id AND enlace_expediente.respuesta_id = registro.id
    LEFT JOIN expedientes expediente ON expediente.id = enlace_expediente.expediente_id
    JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
    WHERE invitacion.token_hash = $1 AND invitacion.utilizada_at IS NULL
      AND invitacion.expira_at > clock_timestamp() AND registro.activo = TRUE
      AND ((solicitud.id IS NOT NULL AND solicitud.activo = TRUE) OR expediente.id IS NOT NULL)
      AND prueba.activo = TRUE
      AND NOT EXISTS (SELECT 1 FROM psi_respuestas_pruebas_preguntas d WHERE d.respuesta_prueba_id = registro.id)
    ${bloquear ? 'FOR UPDATE OF invitacion, registro' : ''}
  `, [hashToken(token)]);
  if (!invitacion) throw new BadRequestException('El enlace no está disponible, venció o ya fue utilizado.');
  return invitacion;
}

export async function consultarInvitacionTest(manager: EntityManager, token: string) {
  const invitacion = await invitacionVigente(manager, token, false);
  return consultarPruebaSolicitud(manager, invitacion.prueba_id);
}

export async function responderInvitacionTest(manager: EntityManager, token: string, respuestas: RespuestaPrueba[]) {
  const invitacion = await invitacionVigente(manager, token, true);
  await completarRespuestasPrueba(manager, invitacion.prueba_id, invitacion.respuesta_id, respuestas);
  await manager.query('UPDATE psi_invitaciones_pruebas SET utilizada_at = CURRENT_TIMESTAMP WHERE id = $1', [invitacion.id]);
}
