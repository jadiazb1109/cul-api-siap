import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SolicitudDocumentoEntity } from '../infrastructure/db/entities/solicitud-documento.entity';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { TipoDocumentoEntity } from '../infrastructure/db/entities/tipo-documento.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';
import { DocumentosArchivoService } from '../infrastructure/storage/documentos-archivo.service';

function documentoRespuesta({ solicitud_id, ...documento }: SolicitudDocumentoEntity) {
  return { ...documento, id_solicitud: solicitud_id };
}

@Injectable()
export class SolicitudesDocumentosUseCase {
  constructor(
    @InjectRepository(SolicitudDocumentoEntity) private readonly documentos: Repository<SolicitudDocumentoEntity>,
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
    return this.documentos.createQueryBuilder('documento')
      .innerJoin(TipoDocumentoEntity, 'tipo', 'tipo.id = documento.tipo_id')
      .leftJoin(UsuarioEntity, 'usuario', 'usuario.id = documento.usuario_id')
      .select(['documento.id', 'documento.fecha', 'documento.tipo_id', 'documento.solicitud_id', 'documento.usuario_id', 'documento.descripcion',
        'documento.ruta', 'documento.nombre_cargado', 'documento.nombre_generado', 'documento.activo'])
      .addSelect('tipo.descripcion', 'tipo_descripcion')
      .addSelect('usuario.usuario', 'usuario_nombre')
      .where('documento.solicitud_id = :idSolicitud', { idSolicitud })
      .orderBy('documento.fecha', 'DESC')
      .addOrderBy('documento.id', 'DESC')
      .getRawAndEntities()
      .then(({ entities, raw }) => entities.map((documento, index) => ({
        ...documentoRespuesta(documento), tipo: raw[index].tipo_descripcion as string, usuario: raw[index].usuario_nombre as string | null,
      })));
  }

  async crear(idSolicitud: number, datos: CrearSolicitudDocumentoDto, archivo: Express.Multer.File | undefined, usuarioId: number) {
    await this.exigirSolicitud(idSolicitud);
    if (!(await this.tipos.existsBy({ id: datos.tipo_id, activo: true }))) throw new BadRequestException('El tipo de documento no existe o está inactivo.');
    const descripcion = datos.descripcion?.trim() ?? '';
    const guardado = await this.archivos.guardar('solicitudes', idSolicitud, archivo);
    try {
      const documento = await this.documentos.save(this.documentos.create({
        tipo_id: datos.tipo_id, solicitud_id: idSolicitud, usuario_id: usuarioId, descripcion, ...guardado, activo: true,
      }));
      return documentoRespuesta(documento);
    } catch (error) {
      await this.archivos.retirar('solicitudes', idSolicitud, guardado);
      throw error;
    }
  }

  private async buscar(idSolicitud: number, id: number) {
    const documento = await this.documentos.findOneBy({ id, solicitud_id: idSolicitud });
    if (!documento) throw new NotFoundException('El documento no existe en esta solicitud.');
    return documento;
  }

  async contenido(idSolicitud: number, id: number) {
    const documento = await this.buscar(idSolicitud, id);
    return this.archivos.leer('solicitudes', idSolicitud, documento);
  }

  async eliminar(idSolicitud: number, id: number): Promise<void> {
    const documento = await this.buscar(idSolicitud, id);
    if (!documento.activo) throw new BadRequestException('El documento ya está eliminado.');
    const resultado = await this.documentos.update({ id, solicitud_id: idSolicitud, activo: true }, { activo: false });
    if (!resultado.affected) throw new BadRequestException('El documento ya está eliminado.');
  }
}
