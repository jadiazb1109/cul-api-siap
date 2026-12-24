import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { DocumentosArchivoService } from '../infrastructure/storage/documentos-archivo.service';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';

type Documento = { id: number; ruta: string; nombre_cargado: string; nombre_generado: string; activo: boolean };

@Injectable()
export class CspDocumentosUseCase {
  constructor(private readonly db: DataSource, private readonly archivos: DocumentosArchivoService) {}

  private async exigirCsp(id: number, usuarioId?: number, manager?: EntityManager, activo = false): Promise<void> {
    const rows: { activo: boolean }[] = await (manager ?? this.db).query(`
      SELECT c.activo FROM csp c JOIN profesionales p ON p.id = c.profesional_id
      WHERE c.id = $1 AND ($2::integer IS NULL OR (p.usuario_id = $2 AND p.activo = TRUE))
      ${manager ? 'FOR UPDATE OF c' : ''}
    `, [id, usuarioId ?? null]);
    if (!rows.length) throw new NotFoundException('El registro CSP no existe o no está asignado.');
    if (activo && !rows[0].activo) throw new BadRequestException('El registro CSP está inactivo.');
  }

  tiposActivos() {
    return this.db.query('SELECT id, descripcion FROM m_tipos_documentos WHERE activo = TRUE ORDER BY descripcion, id');
  }

  async listar(cspId: number, usuarioId?: number) {
    await this.exigirCsp(cspId, usuarioId);
    return this.db.query(`
      SELECT enlace.id, enlace.documento_id, enlace.csp_id, d.fecha, d.tipo_id,
        d.usuario_id, d.descripcion, d.ruta, d.nombre_cargado, d.nombre_generado,
        d.activo, t.descripcion AS tipo, u.usuario
      FROM csp_documentos enlace JOIN documentos d ON d.id = enlace.documento_id
      JOIN csp c ON c.id = enlace.csp_id JOIN profesionales p ON p.id = c.profesional_id
      JOIN m_tipos_documentos t ON t.id = d.tipo_id LEFT JOIN usuarios u ON u.id = d.usuario_id
      WHERE enlace.csp_id = $1 AND ($2::integer IS NULL OR (p.usuario_id = $2 AND p.activo = TRUE))
      ORDER BY d.fecha DESC, enlace.id DESC
    `, [cspId, usuarioId ?? null]);
  }

  async crear(cspId: number, datos: CrearSolicitudDocumentoDto, archivo: Express.Multer.File | undefined, creadorId: number, usuarioId?: number) {
    await this.exigirCsp(cspId, usuarioId, undefined, true);
    const tipos: { id: number }[] = await this.db.query(
      'SELECT id FROM m_tipos_documentos WHERE id = $1 AND activo = TRUE', [datos.tipo_id],
    );
    if (!tipos.length) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
    const guardado = await this.archivos.guardar(archivo);
    let registrado = false;
    try {
      return await this.db.transaction(async manager => {
        await this.exigirCsp(cspId, usuarioId, manager, true);
        const vigentes: { id: number }[] = await manager.query(
          'SELECT id FROM m_tipos_documentos WHERE id = $1 AND activo = TRUE FOR SHARE', [datos.tipo_id],
        );
        if (!vigentes.length) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
        const [documento]: { id: number }[] = await manager.query(`
          INSERT INTO documentos (tipo_id, usuario_id, descripcion, ruta, nombre_cargado, nombre_generado)
          VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
        `, [datos.tipo_id, creadorId, datos.descripcion?.trim() ?? '', guardado.ruta, guardado.nombre_cargado, guardado.nombre_generado]);
        const [enlace]: { id: number }[] = await manager.query(
          'INSERT INTO csp_documentos (csp_id, documento_id) VALUES ($1, $2) RETURNING id', [cspId, documento.id],
        );
        registrado = true;
        return { id: enlace.id };
      });
    } catch (error) {
      if (!registrado) {
        await this.archivos.retirar(guardado);
        throw error;
      }
      Logger.error('No se pudo confirmar el registro del documento CSP; se conservó el archivo.', CspDocumentosUseCase.name);
      throw new InternalServerErrorException('No se pudo confirmar la carga. Verifique la lista antes de intentar nuevamente.');
    }
  }

  async contenido(cspId: number, id: number, usuarioId?: number) {
    const rows: Documento[] = await this.db.query(`
      SELECT enlace.id, d.ruta, d.nombre_cargado, d.nombre_generado, d.activo
      FROM csp_documentos enlace JOIN documentos d ON d.id = enlace.documento_id
      JOIN csp c ON c.id = enlace.csp_id JOIN profesionales p ON p.id = c.profesional_id
      WHERE enlace.csp_id = $1 AND enlace.id = $2
        AND ($3::integer IS NULL OR (p.usuario_id = $3 AND p.activo = TRUE))
    `, [cspId, id, usuarioId ?? null]);
    if (!rows.length) throw new NotFoundException('El documento no existe en este CSP.');
    return this.archivos.leer(rows[0]);
  }

  async eliminar(cspId: number, id: number, usuarioId?: number): Promise<void> {
    await this.db.transaction(async manager => {
      await this.exigirCsp(cspId, usuarioId, manager, true);
      const rows: { id: number }[] = await manager.query(`
        UPDATE documentos SET activo = FALSE, updated_at = CURRENT_TIMESTAMP
        WHERE activo = TRUE AND id IN (
          SELECT documento_id FROM csp_documentos WHERE csp_id = $1 AND id = $2
        ) RETURNING id
      `, [cspId, id]);
      if (rows.length) return;
      const existente: { id: number }[] = await manager.query(
        'SELECT id FROM csp_documentos WHERE csp_id = $1 AND id = $2', [cspId, id],
      );
      if (!existente.length) throw new NotFoundException('El documento no existe en este CSP.');
      throw new BadRequestException('El documento ya está eliminado.');
    });
  }
}
