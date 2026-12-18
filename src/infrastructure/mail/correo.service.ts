import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { crearCorreoBienvenida, crearCorreoRestablecimiento } from './bienvenida.template';
import { crearCorreoRecuperacion } from './recuperacion.template';
import { CorreoSolicitudAsesoria, crearCorreoSolicitudAsesoria } from './solicitud-asesoria.template';
import { crearCorreoTestPendiente } from './test-pendiente.template';
import { obtenerOrigenApp } from '../../common/app-url';

function configuracion(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta configurar ${nombre}`);
  return valor;
}

@Injectable()
export class CorreoService {
  async enviarBienvenida(destinatario: string, nombre: string, usuario: string, clave: string): Promise<void> {
    const enlace = `${obtenerOrigenApp()}/siap/login`;
    await this.enviar(destinatario, 'Bienvenido a SIAP', crearCorreoBienvenida(nombre, usuario, clave, enlace));
  }

  async enviarRestablecimiento(destinatario: string, nombre: string, usuario: string, clave: string): Promise<void> {
    const enlace = `${obtenerOrigenApp()}/siap/login`;
    await this.enviar(destinatario, 'Contraseña restablecida - SIAP', crearCorreoRestablecimiento(nombre, usuario, clave, enlace));
  }

  async enviarCodigoRecuperacion(destinatario: string, codigo: string): Promise<void> {
    await this.enviar(destinatario, 'Código de recuperación - SIAP', crearCorreoRecuperacion(codigo));
  }

  async enviarConfirmacionSolicitud(destinatario: string, datos: CorreoSolicitudAsesoria): Promise<void> {
    const tipo = datos.tipo.replace(/[\r\n]/g, ' ');
    await this.enviar(destinatario, `[${tipo}] Confirmación de la solicitud # ${datos.id}`, crearCorreoSolicitudAsesoria(datos));
  }

  async enviarTestPendiente(destinatario: string, solicitante: string, prueba: string, enlace: string): Promise<void> {
    await this.enviar(destinatario, `${prueba.replace(/[\r\n]/g, ' ')} pendiente por aplicar - SIAP`,
      crearCorreoTestPendiente(solicitante, prueba, enlace));
  }

  private async enviar(destinatario: string, asunto: string, contenido: { html: string; text: string }): Promise<void> {
    const host = configuracion('SMTP_HOST');
    const puerto = Number(configuracion('SMTP_PORT'));
    const seguro = configuracion('SMTP_SECURE');
    if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) throw new Error('SMTP_PORT inválido');
    if (seguro !== 'true' && seguro !== 'false') throw new Error('SMTP_SECURE inválido');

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
        from: { name: configuracion('SMTP_FROM_NAME'), address: configuracion('SMTP_FROM') },
        to: destinatario,
        subject: asunto,
        ...contenido,
      });
      if (!resultado.accepted.length || resultado.rejected.length) {
        throw new Error('El servidor SMTP no aceptó el destinatario');
      }
    } finally {
      transporte.close();
    }
  }
}
