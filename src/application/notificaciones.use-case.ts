import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { validarPlantillaNotificacion, variablesPlantillaNotificacion } from '../infrastructure/mail/notificaciones-plantillas';

export interface Notificacion {
  id: number;
  pagina_id: number;
  pagina: string;
  descripcion: string;
  activo: boolean;
  codigo: string | null;
}

export interface ConfiguracionNotificacion extends Notificacion {
  plantilla: string;
  variables: string[];
}

@Injectable()
export class NotificacionesUseCase {
  constructor(private readonly dataSource: DataSource) {}

  listar(): Promise<Notificacion[]> {
    return this.dataSource.query(`
      SELECT n.id, n.pagina_id, p.titulo AS pagina, n.descripcion, n.activo, n.codigo
      FROM notificaciones n JOIN paginas p ON p.id = n.pagina_id
      ORDER BY p.titulo, n.descripcion, n.id
    `);
  }

  async configuracion(id: number): Promise<ConfiguracionNotificacion> {
    const [notificacion]: Omit<ConfiguracionNotificacion, 'variables'>[] = await this.dataSource.query(`
      SELECT n.id, n.pagina_id, p.titulo AS pagina, n.descripcion, n.plantilla, n.activo, n.codigo
      FROM notificaciones n JOIN paginas p ON p.id = n.pagina_id WHERE n.id = $1
    `, [id]);
    if (!notificacion) throw new RecursoNoEncontradoError('Notificación no encontrada.');
    return { ...notificacion, variables: variablesPlantillaNotificacion(notificacion.codigo) };
  }

  async consultar(id: number): Promise<ConfiguracionNotificacion & { correos: string[] }> {
    const notificacion = await this.configuracion(id);
    const correos: { correo: string }[] = await this.dataSource.query(
      'SELECT correo FROM notificaciones_correos WHERE notificacion_id = $1 ORDER BY correo, id', [id],
    );
    return { ...notificacion, correos: correos.map(item => item.correo) };
  }

  async modificar(id: number, plantilla: string, activo: boolean): Promise<void> {
    const actual = await this.configuracion(id);
    const error = validarPlantillaNotificacion(actual.codigo, plantilla, activo);
    if (error) throw new DatosInvalidosError(error);
    const actualizados: { id: number }[] = await this.dataSource.query(`
      WITH actualizado AS (
        UPDATE notificaciones SET plantilla = $2, activo = $3 WHERE id = $1 RETURNING id
      ) SELECT id FROM actualizado
    `, [id, plantilla, activo]);
    if (!actualizados.length) throw new RecursoNoEncontradoError('Notificación no encontrada.');
  }

  async asignar(id: number, correos: string[]): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const [notificacion]: { id: number }[] = await manager.query(
        'SELECT id FROM notificaciones WHERE id = $1 FOR UPDATE', [id],
      );
      if (!notificacion) throw new RecursoNoEncontradoError('Notificación no encontrada.');
      await manager.query('DELETE FROM notificaciones_correos WHERE notificacion_id = $1', [id]);
      if (correos.length) {
        await manager.query(`
          INSERT INTO notificaciones_correos (notificacion_id, correo)
          SELECT $1, correo FROM unnest($2::text[]) AS correo
        `, [id, correos]);
      }
    });
  }
}
