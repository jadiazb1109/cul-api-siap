import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prioridad, PrioridadRepository as PrioridadRepositoryPort } from '../../domain/prioridad';
import { PrioridadEntity } from '../db/entities/prioridad.entity';

@Injectable()
export class PrioridadRepository implements PrioridadRepositoryPort {
  constructor(
    @InjectRepository(PrioridadEntity) private readonly repository: Repository<PrioridadEntity>,
  ) {}

  listar(): Promise<Prioridad[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivas(): Promise<Prioridad[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Prioridad | null> {
    return this.repository.findOneBy({ id });
  }

  crear(descripcion: string, activo?: boolean): Promise<Prioridad> {
    return this.repository.save(this.repository.create({ descripcion, activo }));
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Prioridad | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(PrioridadEntity)
      .set(activo === undefined ? { descripcion } : { descripcion, activo })
      .where('id = :id', { id })
      .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as Prioridad;
  }
}
