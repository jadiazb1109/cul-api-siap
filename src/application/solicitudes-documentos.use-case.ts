import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { TipoDocumentoEntity } from '../infrastructure/db/entities/tipo-documento.entity';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';
import { DocumentosArchivoService } from '../infrastructure/storage/documentos-archivo.service';

type Documento = { id: number; ruta: string; nombre_cargado: string; nombre_generado: string; activo: boolean };

@Injectable()
export class SolicitudesDocumentosUseCase {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(SolicitudAsesoriaEntity) private readonly solicitudes: Repository<SolicitudAsesoriaEntity>,
    @InjectRepository(TipoDocumentoEntity) private readonly tipos: Repository<TipoDocumentoEntity>,
    private readonly archivos: DocumentosArchivoService,
  ) {}

  private async exigirSolicitud(id: number): Promise<void> {
    if (!Number.isSafeInteger(id) || id < 1 || !(await this.solicitudes.existsBy({ id }))) {
      throw new NotFoundException('La solicitud no existe.');
    }
  }

  async tiposActivos() {
    return this.tipos.find({ select: { id: true, descripcion: true }, where: { activo: true }, order: { descripcion: 'ASC' } });
  }

  async listar(idSolicitud: number) {
    await this.exigirSolicitud(idSolicitud);
    return this.dataSource.query(`
      SELECT enlace.id, enlace.documento_id, enlace.solicitud_id AS id_solicitud,
        d.fecha, d.tipo_id, d.usuario_id, d.descripcion, d.ruta,
        d.nombre_cargado, d.nombre_generado, d.activo, t.descripcion AS tipo, u.usuario
      FROM solicitudes_documentos enlace
      JOIN documentos d ON d.id = enlace.documento_id
      JOIN m_tipos_documentos t ON t.id = d.tipo_id
      LEFT JOIN usuarios u ON u.id = d.usuario_id
      WHERE enlace.solicitud_id = $1 ORDER BY d.fecha DESC, enlace.id DESC
    `, [idSolicitud]);
  }

  async crear(idSolicitud: number, datos: CrearSolicitudDocumentoDto, archivo: Express.Multer.File | undefined, usuarioId: number) {
    await this.exigirSolicitud(idSolicitud);
    if (!(await this.tipos.existsBy({ id: datos.tipo_id, activo: true }))) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
    const descripcion = datos.descripcion?.trim() ?? '';
    const guardado = await this.archivos.guardar(archivo);
    try {
      return await this.dataSource.transaction(async manager => {
        const [documento] = await manager.query(`
          INSERT INTO documentos (tipo_id, usuario_id, descripcion, ruta, nombre_cargado, nombre_generado)
          VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
        `, [datos.tipo_id, usuarioId, descripcion, guardado.ruta, guardado.nombre_cargado, guardado.nombre_generado]);
        const [enlace]: { id: number }[] = await manager.query(`
          INSERT INTO solicitudes_documentos (solicitud_id, documento_id) VALUES ($1, $2) RETURNING id
        `, [idSolicitud, documento.id]);
        return { ...documento, id: enlace.id, documento_id: documento.id, id_solicitud: idSolicitud };
      });
    } catch (error) {
      await this.archivos.retirar(guardado);
      throw error;
    }
  }

  private async buscar(idSolicitud: number, id: number) {
    const [documento]: Documento[] = await this.dataSource.query(`
      SELECT enlace.id, d.ruta, d.nombre_cargado, d.nombre_generado, d.activo
      FROM solicitudes_documentos enlace JOIN documentos d ON d.id = enlace.documento_id
      WHERE enlace.id = $1 AND enlace.solicitud_id = $2
    `, [id, idSolicitud]);
    if (!documento) throw new NotFoundException('El documento no existe en esta solicitud.');
    return documento;
  }

  async contenido(idSolicitud: number, id: number) {
    const documento = await this.buscar(idSolicitud, id);
    return this.archivos.leer(documento);
  }

  async eliminar(idSolicitud: number, id: number): Promise<void> {
    const documento = await this.buscar(idSolicitud, id);
    if (!documento.activo) throw new BadRequestException('El documento ya está eliminado.');
    const resultado: { id: number }[] = await this.dataSource.query(`
      WITH actualizado AS (
        UPDATE documentos SET activo = FALSE, updated_at = CURRENT_TIMESTAMP
        WHERE activo = TRUE AND id IN (
          SELECT documento_id FROM solicitudes_documentos WHERE id = $1 AND solicitud_id = $2
        ) RETURNING id
      ) SELECT id FROM actualizado
    `, [id, idSolicitud]);
    if (!resultado.length) throw new BadRequestException('El documento ya está eliminado.');
  }
}
