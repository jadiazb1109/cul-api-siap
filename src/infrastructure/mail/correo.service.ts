import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { crearCorreoRecuperacion } from './recuperacion.template';
import { CorreoSolicitudAsesoria, crearCorreoSolicitudAsesoria } from './solicitud-asesoria.template';
import { obtenerOrigenApp } from '../../common/app-url';
import { DataSource, EntityManager } from 'typeorm';
import { convert } from 'html-to-text';
import { escaparHtml } from './html';
import { validarPlantillaNotificacion } from './notificaciones-plantillas';

function configuracion(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta configurar ${nombre}`);
  return valor;
}

interface PlantillaCorreo {
  plantilla: string;
  correos: string[];
}

@Injectable()
export class CorreoService {
  constructor(private readonly dataSource: DataSource) {}
  async enviarBienvenida(destinatario: string, nombre: string, usuario: string, clave: string, plantilla: PlantillaCorreo): Promise<void> {
    const enlace = `${obtenerOrigenApp()}/siap/login`;
    await this.enviarPlantilla(plantilla, destinatario, 'Bienvenido a SIAP', { nombre, usuario, clave, enlace }, 'usuario_creado');
  }

  async enviarRestablecimiento(destinatario: string, nombre: string, usuario: string, clave: string, plantilla: PlantillaCorreo): Promise<void> {
    const enlace = `${obtenerOrigenApp()}/siap/login`;
    await this.enviarPlantilla(plantilla, destinatario, 'Contraseña restablecida - SIAP', { nombre, usuario, clave, enlace }, 'usuario_clave_restablecida');
  }

  cargarNotificacionUsuario(codigo: 'usuario_creado' | 'usuario_clave_restablecida', manager: EntityManager): Promise<PlantillaCorreo | null> {
    return this.cargarNotificacion(codigo, manager);
  }

  async enviarCodigoRecuperacion(destinatario: string, codigo: string): Promise<void> {
    await this.enviar(destinatario, 'Código de recuperación - SIAP', crearCorreoRecuperacion(codigo));
  }

  async enviarConfirmacionSolicitud(destinatario: string, datos: CorreoSolicitudAsesoria, esVoluntaria: boolean, variables: Record<string, string>): Promise<boolean> {
    const tipo = datos.tipo.replace(/[\r\n]/g, ' ');
    const asunto = `[${tipo}] Confirmación de la solicitud # ${datos.id}`;
    if (!datos.esRemision && !esVoluntaria) {
      await this.enviar(destinatario, asunto, crearCorreoSolicitudAsesoria(datos));
      return true;
    }
    return this.enviarConfigurado(datos.esRemision ? 'solicitud_remision' : 'solicitud_voluntaria', destinatario, asunto, variables);
  }

  async enviarTestPendiente(destinatario: string, solicitante: string, prueba: string, enlace: string): Promise<boolean> {
    return this.enviarConfigurado('test_pendiente', destinatario,
      `${prueba.replace(/[\r\n]/g, ' ')} pendiente por aplicar - SIAP`, { solicitante, prueba, enlace });
  }

  cargarNotificacionCita(): Promise<PlantillaCorreo | null> {
    return this.cargarNotificacion('cita');
  }

  async enviarCita(destinatarios: string[], variables: Record<string, string>, plantilla: PlantillaCorreo): Promise<void> {
    await this.enviarPlantilla(plantilla, destinatarios, `${variables.evento} - SIAP`, variables, 'cita');
  }

  cargarNotificacionRemision(manager: EntityManager): Promise<PlantillaCorreo | null> {
    return this.cargarNotificacion('remision_externa', manager);
  }

  async enviarRemision(destinatario: string, id: number, variables: Record<string, string>, plantilla: PlantillaCorreo): Promise<void> {
    await this.enviarPlantilla(plantilla, destinatario, `Remisión externa #${id} - SIAP`, variables, 'remision_externa');
  }

  private async cargarNotificacion(codigo: string, manager?: EntityManager): Promise<PlantillaCorreo | null> {
    const [notificacion]: { plantilla: string; activo: boolean; correos: string[] }[] = await (manager ?? this.dataSource).query(`
      SELECT n.plantilla, n.activo, ARRAY(
        SELECT correo FROM notificaciones_correos WHERE notificacion_id = n.id ORDER BY correo
      ) AS correos FROM notificaciones n WHERE n.codigo = $1
      ${manager ? 'FOR SHARE OF n' : ''}
    `, [codigo]);
    if (!notificacion) throw new Error(`Falta configurar la notificación ${codigo}`);
    if (!notificacion.activo) return null;
    const error = validarPlantillaNotificacion(codigo, notificacion.plantilla, true);
    if (error) throw new Error(error);
    return notificacion;
  }

  private async enviarConfigurado(codigo: string, destinatario: string, asunto: string, variables: Record<string, string>): Promise<boolean> {
    const plantilla = await this.cargarNotificacion(codigo);
    if (!plantilla) return false;
    await this.enviarPlantilla(plantilla, destinatario, asunto, variables, codigo);
    return true;
  }

  private async enviarPlantilla(plantilla: PlantillaCorreo, destinatario: string | string[], asunto: string, variables: Record<string, string>, codigo: string): Promise<void> {
    const html = plantilla.plantilla.replace(/\{\{([^{}]+)\}\}/g, (_texto, clave: string) => {
      if (!Object.hasOwn(variables, clave)) throw new Error(`Variable de plantilla desconocida: ${clave}`);
      return escaparHtml(variables[clave]);
    });
    await this.enviar(destinatario, asunto, { html, text: convert(html) }, plantilla.correos, codigo);
  }

  private async enviar(destinatario: string | string[], asunto: string, contenido: { html: string; text: string }, copias: string[] = [], codigo?: string): Promise<void> {
    const host = configuracion('SMTP_HOST');
    const puerto = Number(configuracion('SMTP_PORT'));
    const seguro = configuracion('SMTP_SECURE');
    if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) throw new Error('SMTP_PORT inválido');
    if (seguro !== 'true' && seguro !== 'false') throw new Error('SMTP_SECURE inválido');
    const destinatariosEnvio = Array.isArray(destinatario) ? destinatario.map(correo => correo.toLowerCase()) : destinatario.toLowerCase();
    const copiasEnvio = copias.map(correo => correo.toLowerCase());

    const transporte = nodemailer.createTransport({
      host,
      port: puerto,
      secure: seguro === 'true',
      requireTLS: seguro === 'false',
      auth: { user: configuracion('SMTP_USER'), pass: configuracion('SMTP_PASS') },
      connectionTimeout: 15000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
    try {
      const resultado = await transporte.sendMail({
        from: { name: configuracion('SMTP_FROM_NAME'), address: configuracion('SMTP_FROM').toLowerCase() },
        to: destinatariosEnvio,
        cc: copiasEnvio,
        subject: asunto,
        ...contenido,
      });
      const destinatarios = Array.isArray(destinatariosEnvio) ? destinatariosEnvio : [destinatariosEnvio];
      if (!destinatarios.every(esperado => resultado.accepted.some((direccion: string) => direccion.toLowerCase() === esperado))) {
        throw new Error('El servidor SMTP no aceptó todos los destinatarios');
      }
      if (resultado.rejected.length) {
        Logger.warn('El servidor SMTP rechazó una o más copias del correo.', CorreoService.name);
      }
      if (codigo) {
        const aceptadas = new Set(resultado.accepted.map((direccion: string) => direccion.toLowerCase()));
        const copiasAceptadas = copiasEnvio.filter(copia => aceptadas.has(copia)).length;
        const detalle = `Notificación ${codigo}: SMTP aceptó ${copiasAceptadas} de ${copiasEnvio.length} copias configuradas.`;
        if (copiasAceptadas < copiasEnvio.length) Logger.warn(detalle, CorreoService.name);
        else Logger.log(detalle, CorreoService.name);
      }
    } finally {
      transporte.close();
    }
  }
}
