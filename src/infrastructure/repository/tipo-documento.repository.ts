import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoDocumento, TipoDocumentoRepository as TipoDocumentoRepositoryPort } from '../../domain/tipo-documento';
import { TipoDocumentoEntity } from '../db/entities/tipo-documento.entity';

@Injectable()
export class TipoDocumentoRepository implements TipoDocumentoRepositoryPort {
  constructor(
    @InjectRepository(TipoDocumentoEntity) private readonly repository: Repository<TipoDocumentoEntity>,
  ) {}

  listar(): Promise<TipoDocumento[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<TipoDocumento[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<TipoDocumento | null> {
    return this.repository.findOneBy({ id });
  }

  crear(descripcion: string, activo?: boolean): Promise<TipoDocumento> {
    return this.repository.save(this.repository.create({ descripcion, activo }));
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoDocumento | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(TipoDocumentoEntity)
      .set(activo === undefined ? { descripcion } : { descripcion, activo })
      .where('id = :id', { id })
      .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as TipoDocumento;
  }
}
