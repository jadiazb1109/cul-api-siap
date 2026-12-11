import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import {
  TipoIdentificacion,
  TipoIdentificacionRepository as TipoIdentificacionRepositoryPort,
} from '../../domain/tipo-identificacion';
import { TipoIdentificacionEntity } from '../db/entities/tipo-identificacion.entity';

@Injectable()
export class TipoIdentificacionRepository implements TipoIdentificacionRepositoryPort {
  constructor(
    @InjectRepository(TipoIdentificacionEntity) private readonly repository: Repository<TipoIdentificacionEntity>,
  ) {}

  listar(): Promise<TipoIdentificacion[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<TipoIdentificacion[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<TipoIdentificacion | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(abreviatura: string, descripcion: string, activo?: boolean): Promise<TipoIdentificacion> {
    try {
      return await this.repository.save(this.repository.create({ abreviatura, descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(
    id: number,
    abreviatura: string,
    descripcion: string,
    activo?: boolean,
  ): Promise<TipoIdentificacion | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(TipoIdentificacionEntity)
        .set(activo === undefined ? { abreviatura, descripcion } : { abreviatura, descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'abreviatura', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as TipoIdentificacion;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un tipo de identificacion con esa abreviatura o descripcion');
    }
  }
}
