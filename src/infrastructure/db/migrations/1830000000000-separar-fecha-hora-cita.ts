import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class SepararFechaHoraCita1830000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const filaAnterior = '<tr><td style="padding:16px"><div style="font-size:12px;color:#527087;font-weight:bold">INICIO</div><div style="margin-top:7px;font-size:16px">{{fecha_inicio}}</div></td><td style="padding:16px"><div style="font-size:12px;color:#527087;font-weight:bold">FIN</div><div style="margin-top:7px;font-size:16px">{{fecha_fin}}</div></td></tr>';
    const filasNuevas = `<tr><td colspan="2" style="padding:16px"><div style="font-size:12px;color:#527087;font-weight:bold">FECHA</div><div style="margin-top:7px;font-size:16px">{{fecha_cita}}</div></td></tr>
<tr><td style="padding:16px;border-top:1px solid #d5e5f1"><div style="font-size:12px;color:#527087;font-weight:bold">HORA DE INICIO</div><div style="margin-top:7px;font-size:16px">{{hora_inicio}}</div></td><td style="padding:16px;border-top:1px solid #d5e5f1"><div style="font-size:12px;color:#527087;font-weight:bold">HORA DE FIN</div><div style="margin-top:7px;font-size:16px">{{hora_fin}}</div></td></tr>`;
    const [notificacion]: { plantilla: string }[] = await queryRunner.query(
      'SELECT plantilla FROM notificaciones WHERE codigo = $1 FOR UPDATE', ['cita'],
    );
    if (!notificacion) throw new Error('No existe la notificación de citas.');
    if (!notificacion.plantilla.includes(filaAnterior)) {
      Logger.warn('La plantilla de citas fue personalizada; actualice manualmente sus variables de fecha y hora.', SepararFechaHoraCita1830000000000.name);
      return;
    }
    await queryRunner.query('UPDATE notificaciones SET plantilla = $1 WHERE codigo = $2',
      [notificacion.plantilla.replace(filaAnterior, filasNuevas), 'cita']);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la configuración de la plantilla.');
  }
}
