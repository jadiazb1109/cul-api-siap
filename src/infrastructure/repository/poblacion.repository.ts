import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriaPoblacion, Poblacion, PoblacionRepository as PoblacionRepositoryPort } from '../../domain/poblacion';
import { PoblacionEntity } from '../db/entities/poblacion.entity';

@Injectable()
export class PoblacionRepository implements PoblacionRepositoryPort {
  constructor(
    @InjectRepository(PoblacionEntity) private readonly repository: Repository<PoblacionEntity>,
  ) {}

  listar(): Promise<Poblacion[]> {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  listarActivos(): Promise<Poblacion[]> {
    return this.repository.find({ where: { activo: true }, order: { id: 'ASC' } });
  }

  listarActivosPorCategoria(categoria: CategoriaPoblacion): Promise<Poblacion[]> {
    return this.repository.find({ where: { categoria, activo: true }, order: { id: 'ASC' } });
  }

  buscar(id: number): Promise<Poblacion | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(datos: Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>): Promise<Poblacion> {
    return this.repository.save(this.repository.create(datos));
  }

  async actualizar(
    id: number,
    datos: Partial<Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<Poblacion | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(PoblacionEntity)
      .set(datos)
      .where('id = :id', { id })
      .returning(['id', 'categoria', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as Poblacion;
  }
}
