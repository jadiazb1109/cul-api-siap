import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cargo, CargoRepository as CargoRepositoryPort } from '../../domain/cargo';
import { CargoEntity } from '../db/entities/cargo.entity';

@Injectable()
export class CargoRepository implements CargoRepositoryPort {
  constructor(
    @InjectRepository(CargoEntity) private readonly repository: Repository<CargoEntity>,
  ) {}

  listar(): Promise<Cargo[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<Cargo[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Cargo | null> {
    return this.repository.findOneBy({ id });
  }

  crear(descripcion: string, activo?: boolean): Promise<Cargo> {
    return this.repository.save(this.repository.create({ descripcion, activo }));
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Cargo | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(CargoEntity)
      .set(activo === undefined ? { descripcion } : { descripcion, activo })
      .where('id = :id', { id })
      .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as Cargo;
  }
}
