import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { DocumentosArchivoService } from '../infrastructure/storage/documentos-archivo.service';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';

type Documento = { id: number; ruta: string; nombre_cargado: string; nombre_generado: string; activo: boolean };

@Injectable()
export class RemisionesExternasDocumentosUseCase {
  constructor(private readonly dataSource: DataSource, private readonly archivos: DocumentosArchivoService) {}

  private async exigirRemision(id: number, manager?: EntityManager, activa = false, propietarioId?: number): Promise<void> {
    const rows: { activo: boolean }[] = await (manager ?? this.dataSource).query(
      `SELECT activo FROM remisiones_externas WHERE id = $1 AND ($2::integer IS NULL OR usuario_id = $2)${manager ? ' FOR UPDATE' : ''}`,
      [id, propietarioId ?? null],
    );
    if (!rows.length) throw new NotFoundException('La remisión externa no existe.');
    if (activa && !rows[0].activo) throw new BadRequestException('La remisión externa está inactiva.');
  }

  tiposActivos() {
    return this.dataSource.query('SELECT id, descripcion FROM m_tipos_documentos WHERE activo = TRUE ORDER BY descripcion, id');
  }

  async listar(remisionId: number, propietarioId?: number) {
    await this.exigirRemision(remisionId, undefined, false, propietarioId);
    return this.dataSource.query(`
      SELECT enlace.id, enlace.documento_id, enlace.remisiones_externas_id, d.fecha, d.tipo_id,
        d.usuario_id, d.descripcion, d.ruta, d.nombre_cargado, d.nombre_generado,
        d.activo, t.descripcion AS tipo, u.usuario
      FROM remisiones_externas_documentos enlace JOIN documentos d ON d.id = enlace.documento_id
      JOIN remisiones_externas r ON r.id = enlace.remisiones_externas_id
      JOIN m_tipos_documentos t ON t.id = d.tipo_id
      LEFT JOIN usuarios u ON u.id = d.usuario_id
      WHERE enlace.remisiones_externas_id = $1 AND ($2::integer IS NULL OR r.usuario_id = $2)
      ORDER BY d.fecha DESC, enlace.id DESC
    `, [remisionId, propietarioId ?? null]);
  }

  async crear(remisionId: number, datos: CrearSolicitudDocumentoDto, archivo: Express.Multer.File | undefined, usuarioId: number, propietarioId?: number) {
    await this.exigirRemision(remisionId, undefined, true, propietarioId);
    const tipos: { id: number }[] = await this.dataSource.query(
      'SELECT id FROM m_tipos_documentos WHERE id = $1 AND activo = TRUE', [datos.tipo_id],
    );
    if (!tipos.length) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
    const guardado = await this.archivos.guardar(archivo);
    let registrado = false;
    try {
      return await this.dataSource.transaction(async manager => {
        await this.exigirRemision(remisionId, manager, true, propietarioId);
        const vigentes: { id: number }[] = await manager.query(
          'SELECT id FROM m_tipos_documentos WHERE id = $1 AND activo = TRUE FOR SHARE', [datos.tipo_id],
        );
        if (!vigentes.length) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
        const [documento]: { id: number }[] = await manager.query(`
          INSERT INTO documentos (tipo_id, usuario_id, descripcion, ruta, nombre_cargado, nombre_generado)
          VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
        `, [datos.tipo_id, usuarioId, datos.descripcion?.trim() ?? '', guardado.ruta, guardado.nombre_cargado, guardado.nombre_generado]);
        const [enlace]: { id: number }[] = await manager.query(`
          INSERT INTO remisiones_externas_documentos (remisiones_externas_id, documento_id) VALUES ($1, $2) RETURNING id
        `, [remisionId, documento.id]);
        registrado = true;
        return { id: enlace.id };
      });
    } catch (error) {
      if (!registrado) {
        await this.archivos.retirar(guardado);
        throw error;
      }
      Logger.error('No se pudo confirmar el registro del documento de remisión; se conservó el archivo.', RemisionesExternasDocumentosUseCase.name);
      throw new InternalServerErrorException('No se pudo confirmar la carga. Verifique la lista antes de intentar nuevamente.');
    }
  }

  private async buscar(remisionId: number, id: number, propietarioId?: number): Promise<Documento> {
    const rows: Documento[] = await this.dataSource.query(`
      SELECT enlace.id, d.ruta, d.nombre_cargado, d.nombre_generado, d.activo
      FROM remisiones_externas_documentos enlace JOIN documentos d ON d.id = enlace.documento_id
      JOIN remisiones_externas r ON r.id = enlace.remisiones_externas_id
      WHERE enlace.remisiones_externas_id = $1 AND enlace.id = $2 AND ($3::integer IS NULL OR r.usuario_id = $3)
    `, [remisionId, id, propietarioId ?? null]);
    if (!rows.length) throw new NotFoundException('El documento no existe en esta remisión.');
    return rows[0];
  }

  async contenido(remisionId: number, id: number, propietarioId?: number) {
    return this.archivos.leer(await this.buscar(remisionId, id, propietarioId));
  }

  async eliminar(remisionId: number, id: number, propietarioId?: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      await this.exigirRemision(remisionId, manager, true, propietarioId);
      const rows: { id: number }[] = await manager.query(`
        WITH actualizado AS (
          UPDATE documentos SET activo = FALSE, updated_at = CURRENT_TIMESTAMP
          WHERE activo = TRUE AND id IN (
            SELECT documento_id FROM remisiones_externas_documentos WHERE remisiones_externas_id = $1 AND id = $2
          ) RETURNING id
        ) SELECT id FROM actualizado
      `, [remisionId, id]);
      if (rows.length) return;
      const existente: { id: number }[] = await manager.query(
        'SELECT id FROM remisiones_externas_documentos WHERE remisiones_externas_id = $1 AND id = $2', [remisionId, id],
      );
      if (!existente.length) throw new NotFoundException('El documento no existe en esta remisión.');
      throw new BadRequestException('El documento ya está eliminado.');
    });
  }
}
