import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';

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

type ArchivoGuardado = { ruta: string; nombre_cargado: string; nombre_generado: string };

@Injectable()
export class DocumentosArchivoService {
  private readonly logger = new Logger(DocumentosArchivoService.name);
  private readonly raiz = path.resolve(process.env.DOCUMENTOS_DIR || path.join(process.cwd(), 'documentos'));

  async guardar(archivo?: Express.Multer.File): Promise<ArchivoGuardado> {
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
    await fs.mkdir(this.raiz, { recursive: true, mode: 0o700 });
    await fs.writeFile(path.join(this.raiz, generado), archivo.buffer, { flag: 'wx', mode: 0o600 });
    return { ruta: generado, nombre_cargado: nombre, nombre_generado: generado };
  }

  async retirar(archivo: ArchivoGuardado): Promise<void> {
    try {
      await fs.unlink(path.join(this.raiz, archivo.nombre_generado));
    } catch (error) {
      this.logger.error(`No se pudo retirar el archivo ${archivo.nombre_generado} tras fallar el registro.`, error instanceof Error ? error.stack : String(error));
    }
  }

  async leer(documento: ArchivoGuardado) {
    const extension = path.extname(documento.nombre_generado).toLowerCase();
    const formato = formatos[extension];
    const partes = typeof documento.ruta === 'string' ? documento.ruta.split('/') : [];
    if (!formato || !/^[0-9a-f-]{36}\.[a-z]+$/i.test(documento.nombre_generado) ||
        partes.length === 0 || partes[partes.length - 1] !== documento.nombre_generado ||
        partes.some(parte => !parte || parte === '.' || parte === '..' || /[\\\x00-\x1f\x7f]/.test(parte))) {
      this.logger.error('Ruta inválida del documento.');
      throw new InternalServerErrorException('No fue posible acceder al documento.');
    }
    try {
      const raizReal = await fs.realpath(this.raiz);
      const rutaReal = await fs.realpath(path.join(raizReal, ...partes));
      const relativa = path.relative(raizReal, rutaReal);
      if (!relativa || relativa === '..' || relativa.startsWith(`..${path.sep}`) || path.isAbsolute(relativa)) {
        this.logger.error('La ruta del documento está fuera del directorio permitido.');
        throw new InternalServerErrorException('No fue posible acceder al documento.');
      }
      return { contenido: await fs.readFile(rutaReal), mime: formato.mime, nombre: documento.nombre_cargado };
    } catch (error) {
      this.logger.error('No fue posible leer el documento.', error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException('No fue posible acceder al archivo del documento.');
    }
  }
}
