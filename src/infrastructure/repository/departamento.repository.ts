import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { Departamento, DepartamentoRepository as DepartamentoRepositoryPort } from '../../domain/departamento';
import { DepartamentoEntity } from '../db/entities/departamento.entity';

@Injectable()
export class DepartamentoRepository implements DepartamentoRepositoryPort {
  constructor(
    @InjectRepository(DepartamentoEntity) private readonly repository: Repository<DepartamentoEntity>,
  ) {}

  listar(): Promise<Departamento[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<Departamento[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Departamento | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(descripcion: string, activo?: boolean): Promise<Departamento> {
    try {
      return await this.repository.save(this.repository.create({ descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Departamento | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(DepartamentoEntity)
        .set(activo === undefined ? { descripcion } : { descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as Departamento;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un departamento con esa descripcion');
    }
  }
}
