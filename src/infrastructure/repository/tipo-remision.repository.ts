import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { TipoRemision, TipoRemisionRepository as TipoRemisionRepositoryPort } from '../../domain/tipo-remision';
import { TipoRemisionEntity } from '../db/entities/tipo-remision.entity';

@Injectable()
export class TipoRemisionRepository implements TipoRemisionRepositoryPort {
  constructor(
    @InjectRepository(TipoRemisionEntity) private readonly repository: Repository<TipoRemisionEntity>,
  ) {}

  listar(): Promise<TipoRemision[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<TipoRemision[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<TipoRemision | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(descripcion: string, activo?: boolean): Promise<TipoRemision> {
    try {
      return await this.repository.save(this.repository.create({ descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoRemision | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(TipoRemisionEntity)
        .set(activo === undefined ? { descripcion } : { descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as TipoRemision;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un tipo de remision con esa descripcion');
    }
  }
}
