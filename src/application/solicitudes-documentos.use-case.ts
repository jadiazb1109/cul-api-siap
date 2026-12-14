import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';
import { Repository } from 'typeorm';
import { SolicitudDocumentoEntity } from '../infrastructure/db/entities/solicitud-documento.entity';
import { SolicitudAsesoriaEntity } from '../infrastructure/db/entities/solicitud-asesoria.entity';
import { TipoDocumentoEntity } from '../infrastructure/db/entities/tipo-documento.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';
import { CrearSolicitudDocumentoDto } from '../routes/dto/solicitud-documento.dto';

const { fileTypeFromBuffer }: {
  fileTypeFromBuffer: (buffer: Uint8Array) => Promise<{ ext: string } | undefined>;
} = require('file-type');

const formatos: Record<string, { firma: string; mime: string }> = {
  '.pdf': { firma: 'pdf', mime: 'application/pdf' },
  '.jpg': { firma: 'jpg', mime: 'image/jpeg' },
  '.jpeg': { firma: 'jpg', mime: 'image/jpeg' },
  '.png': { firma: 'png', mime: 'image/png' },
  '.gif': { firma: 'gif', mime: 'image/gif' },
  '.webp': { firma: 'webp', mime: 'image/webp' },
  '.doc': { firma: 'cfb', mime: 'application/msword' },
  '.docx': { firma: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
};

function documentoRespuesta({ solicitud_id, ...documento }: SolicitudDocumentoEntity) {
  return { ...documento, id_solicitud: solicitud_id };
}

@Injectable()
export class SolicitudesDocumentosUseCase {
  private readonly logger = new Logger(SolicitudesDocumentosUseCase.name);
  private readonly raiz = path.resolve(process.env.DOCUMENTOS_DIR || path.join(process.cwd(), 'documentos'));

  constructor(
    @InjectRepository(SolicitudDocumentoEntity) private readonly documentos: Repository<SolicitudDocumentoEntity>,
    @InjectRepository(SolicitudAsesoriaEntity) private readonly solicitudes: Repository<SolicitudAsesoriaEntity>,
    @InjectRepository(TipoDocumentoEntity) private readonly tipos: Repository<TipoDocumentoEntity>,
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
    if (!archivo || !archivo.size || !archivo.buffer) throw new BadRequestException('Seleccione un archivo.');
    const nombre = path.basename(archivo.originalname.replace(/\\/g, '/'));
    if (!nombre || nombre.length > 500 || /[\x00-\x1f\x7f]/.test(nombre)) throw new BadRequestException('El nombre del archivo no es válido.');
    const extension = path.extname(nombre).toLowerCase();
    const formato = formatos[extension];
    const detectado = await fileTypeFromBuffer(archivo.buffer);
    const esDoc = extension === '.doc' && archivo.buffer.subarray(0, 8).equals(Buffer.from('d0cf11e0a1b11ae1', 'hex'));
    if (!formato || (!esDoc && detectado?.ext !== formato.firma)) {
      throw new BadRequestException('Solo se aceptan PDF, imágenes JPG, PNG, GIF o WEBP y documentos Word DOC o DOCX válidos.');
    }
    const generado = randomUUID() + extension;
    const ruta = path.posix.join('solicitudes', String(idSolicitud), generado);
    const directorio = path.join(this.raiz, 'solicitudes', String(idSolicitud));
    const destino = path.join(directorio, generado);
    await fs.mkdir(directorio, { recursive: true, mode: 0o700 });
    await fs.writeFile(destino, archivo.buffer, { flag: 'wx', mode: 0o600 });
    try {
      const documento = await this.documentos.save(this.documentos.create({
        tipo_id: datos.tipo_id, solicitud_id: idSolicitud, usuario_id: usuarioId, descripcion, ruta,
        nombre_cargado: nombre, nombre_generado: generado, activo: true,
      }));
      return documentoRespuesta(documento);
    } catch (error) {
      try { await fs.unlink(destino); } catch (cleanupError) {
        this.logger.error(`No se pudo retirar el archivo ${generado} tras fallar el registro.`, cleanupError instanceof Error ? cleanupError.stack : String(cleanupError));
      }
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
    const extension = path.extname(documento.nombre_generado).toLowerCase();
    const formato = formatos[extension];
    const rutaActual = path.posix.join('solicitudes', String(idSolicitud), documento.nombre_generado);
    const rutaAnterior = path.posix.join(String(idSolicitud), documento.nombre_generado);
    if (!formato || !/^[0-9a-f-]{36}\.[a-z]+$/i.test(documento.nombre_generado) ||
        (documento.ruta !== rutaActual && documento.ruta !== rutaAnterior)) {
      this.logger.error(`Ruta inválida del documento #${id}.`);
      throw new InternalServerErrorException('No fue posible acceder al documento.');
    }
    try {
      return { contenido: await fs.readFile(path.join(this.raiz, ...documento.ruta.split('/'))), mime: formato.mime, nombre: documento.nombre_cargado };
    } catch (error) {
      this.logger.error(`No fue posible leer el documento #${id}.`, error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException('No fue posible acceder al archivo del documento.');
    }
  }

  async eliminar(idSolicitud: number, id: number): Promise<void> {
    const documento = await this.buscar(idSolicitud, id);
    if (!documento.activo) throw new BadRequestException('El documento ya está eliminado.');
    const resultado = await this.documentos.update({ id, solicitud_id: idSolicitud, activo: true }, { activo: false });
    if (!resultado.affected) throw new BadRequestException('El documento ya está eliminado.');
  }
}
