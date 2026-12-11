import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { CategoriaPoblacion, Poblacion, PoblacionRepository as PoblacionRepositoryPort } from '../../domain/poblacion';
import { PoblacionEntity } from '../db/entities/poblacion.entity';

@Injectable()
export class PoblacionRepository implements PoblacionRepositoryPort {
  constructor(
    @InjectRepository(PoblacionEntity) private readonly repository: Repository<PoblacionEntity>,
  ) {}

  listar(): Promise<Poblacion[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<Poblacion[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivosPorCategoria(categoria: CategoriaPoblacion): Promise<Poblacion[]> {
    return this.repository.find({ where: { categoria, activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Poblacion | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(datos: Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>): Promise<Poblacion> {
    try {
      return await this.repository.save(this.repository.create(datos));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(
    id: number,
    datos: Partial<Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<Poblacion | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(PoblacionEntity)
        .set(datos)
        .where('id = :id', { id })
        .returning(['id', 'categoria', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as Poblacion;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError) {
      const driverError = error.driverError as { code?: string; constraint?: string };
      if (driverError.code === '23505' &&
          driverError.constraint === 'uq_m_poblaciones_categoria_descripcion_normalizada') {
        throw new RegistroDuplicadoError('Ya existe una población con esa descripción en la categoría seleccionada');
      }
    }
  }
}
