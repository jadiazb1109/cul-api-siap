import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { Periodo, PeriodoRepository as PeriodoRepositoryPort } from '../../domain/periodo';
import { PeriodoEntity } from '../db/entities/periodo.entity';

@Injectable()
export class PeriodoRepository implements PeriodoRepositoryPort {
  constructor(
    @InjectRepository(PeriodoEntity) private readonly repository: Repository<PeriodoEntity>,
  ) {}

  listar(): Promise<Periodo[]> {
    return this.repository.find({ order: { descripcion: 'DESC', id: 'ASC' } });
  }

  listarActivos(): Promise<Periodo[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'DESC', id: 'ASC' } });
  }

  buscarActual(): Promise<Periodo | null> {
    return this.repository.findOneBy({ is_actual: true });
  }

  buscar(id: number): Promise<Periodo | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(datos: Omit<Periodo, 'id' | 'created_at' | 'updated_at'>): Promise<Periodo> {
    try {
      return await this.repository.manager.transaction(async (manager) => {
        if (datos.is_actual) {
          await manager.update(PeriodoEntity, { is_actual: true }, { is_actual: false });
        }
        return manager.save(PeriodoEntity, manager.create(PeriodoEntity, datos));
      });
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(
    id: number,
    datos: Partial<Omit<Periodo, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<Periodo | null> {
    try {
      return await this.repository.manager.transaction(async (manager) => {
        if (datos.is_actual) {
          await manager.createQueryBuilder()
            .update(PeriodoEntity)
            .set({ is_actual: false })
            .where('id != :id', { id })
            .execute();
        }
        const resultado = await manager.createQueryBuilder()
          .update(PeriodoEntity)
          .set(datos)
          .where('id = :id', { id })
          .returning(['id', 'descripcion', 'fecha_inicio', 'fecha_fin', 'is_actual', 'activo', 'created_at', 'updated_at'])
          .execute();
        if (!resultado.affected) return null;
        return resultado.raw[0] as Periodo;
      });
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError) {
      const code = (error.driverError as { code?: string }).code;
      if (code === '23505') throw new RegistroDuplicadoError('Ya existe un periodo actual');
    }
  }
}
