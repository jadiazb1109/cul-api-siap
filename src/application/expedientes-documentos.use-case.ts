import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DocumentosArchivoService } from '../infrastructure/storage/documentos-archivo.service';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';

type Documento = {
  id: number; ruta: string; nombre_cargado: string; nombre_generado: string; activo: boolean;
};

@Injectable()
export class ExpedientesDocumentosUseCase {
  constructor(private readonly dataSource: DataSource, private readonly archivos: DocumentosArchivoService) {}

  private async exigirExpediente(id: number): Promise<void> {
    const registros: { existe: boolean }[] = await this.dataSource.query(
      'SELECT EXISTS (SELECT 1 FROM expedientes WHERE id = $1) AS existe', [id],
    );
    if (!registros[0].existe) throw new NotFoundException('El expediente no existe.');
  }

  tiposActivos() {
    return this.dataSource.query('SELECT id, descripcion FROM m_tipos_documentos WHERE activo = TRUE ORDER BY descripcion, id');
  }

  async listar(expedienteId: number) {
    await this.exigirExpediente(expedienteId);
    return this.dataSource.query(`
      SELECT d.id, d.fecha, d.tipo_id, d.expediente_id, d.usuario_id, d.descripcion, d.ruta,
        d.nombre_cargado, d.nombre_generado, d.activo, t.descripcion AS tipo, u.usuario
      FROM expedientes_documentos d JOIN m_tipos_documentos t ON t.id = d.tipo_id
      LEFT JOIN usuarios u ON u.id = d.usuario_id
      WHERE d.expediente_id = $1 ORDER BY d.fecha DESC, d.id DESC
    `, [expedienteId]);
  }

  async crear(expedienteId: number, datos: CrearSolicitudDocumentoDto, archivo: Express.Multer.File | undefined, usuarioId: number) {
    await this.exigirExpediente(expedienteId);
    const tipos: { id: number }[] = await this.dataSource.query(
      'SELECT id FROM m_tipos_documentos WHERE id = $1 AND activo = TRUE', [datos.tipo_id],
    );
    if (!tipos.length) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
    const guardado = await this.archivos.guardar('expedientes', expedienteId, archivo);
    try {
      const registros: { id: number }[] = await this.dataSource.query(`
        INSERT INTO expedientes_documentos
          (tipo_id, expediente_id, usuario_id, descripcion, ruta, nombre_cargado, nombre_generado)
        VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
      `, [datos.tipo_id, expedienteId, usuarioId, datos.descripcion?.trim() ?? '', guardado.ruta,
        guardado.nombre_cargado, guardado.nombre_generado]);
      return { id: registros[0].id };
    } catch (error) {
      await this.archivos.retirar('expedientes', expedienteId, guardado);
      throw error;
    }
  }

  private async buscar(expedienteId: number, id: number): Promise<Documento> {
    const registros: Documento[] = await this.dataSource.query(
      'SELECT id, ruta, nombre_cargado, nombre_generado, activo FROM expedientes_documentos WHERE expediente_id = $1 AND id = $2',
      [expedienteId, id],
    );
    if (!registros.length) throw new NotFoundException('El documento no existe en este expediente.');
    return registros[0];
  }

  async contenido(expedienteId: number, id: number) {
    return this.archivos.leer('expedientes', expedienteId, await this.buscar(expedienteId, id));
  }

  async eliminar(expedienteId: number, id: number): Promise<void> {
    await this.buscar(expedienteId, id);
    const registros: { id: number }[] = await this.dataSource.query(`
      UPDATE expedientes_documentos SET activo = FALSE, updated_at = CURRENT_TIMESTAMP
      WHERE expediente_id = $1 AND id = $2 AND activo = TRUE RETURNING id
    `, [expedienteId, id]);
    if (!registros.length) throw new BadRequestException('El documento ya está eliminado.');
  }
}
