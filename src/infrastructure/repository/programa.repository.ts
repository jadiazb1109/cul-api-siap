import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { Programa, ProgramaRepository as ProgramaRepositoryPort } from '../../domain/programa';
import { ProgramaEntity } from '../db/entities/programa.entity';

@Injectable()
export class ProgramaRepository implements ProgramaRepositoryPort {
  constructor(
    @InjectRepository(ProgramaEntity) private readonly repository: Repository<ProgramaEntity>,
  ) {}

  listar(): Promise<Programa[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<Programa[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Programa | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(descripcion: string, activo?: boolean): Promise<Programa> {
    try {
      return await this.repository.save(this.repository.create({ descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Programa | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(ProgramaEntity)
        .set(activo === undefined ? { descripcion } : { descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as Programa;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un programa con esa descripcion');
    }
  }
}
