import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { Periodo, PeriodoRepository as PeriodoRepositoryPort } from '../../domain/periodo';
import { PeriodoEntity } from '../db/entities/periodo.entity';

function comoPeriodo({ es_actual, ...periodo }: PeriodoEntity): Periodo {
  return { ...periodo, is_actual: es_actual };
}

@Injectable()
export class PeriodoRepository implements PeriodoRepositoryPort {
  constructor(
    @InjectRepository(PeriodoEntity) private readonly repository: Repository<PeriodoEntity>,
  ) {}

  async listar(): Promise<Periodo[]> {
    return (await this.repository.find({ order: { descripcion: 'DESC', id: 'ASC' } })).map(comoPeriodo);
  }

  async listarActivos(): Promise<Periodo[]> {
    return (await this.repository.find({ where: { activo: true }, order: { descripcion: 'DESC', id: 'ASC' } })).map(comoPeriodo);
  }

  async buscarActual(): Promise<Periodo | null> {
    const periodo = await this.repository.findOneBy({ es_actual: true });
    return periodo ? comoPeriodo(periodo) : null;
  }

  async buscar(id: number): Promise<Periodo | null> {
    const periodo = await this.repository.findOneBy({ id });
    return periodo ? comoPeriodo(periodo) : null;
  }

  async crear(datos: Omit<Periodo, 'id' | 'created_at' | 'updated_at'>): Promise<Periodo> {
    try {
      return await this.repository.manager.transaction(async (manager) => {
        if (datos.is_actual) {
          await manager.update(PeriodoEntity, { es_actual: true }, { es_actual: false });
        }
        const { is_actual, ...columnas } = datos;
        const periodo = await manager.save(PeriodoEntity, manager.create(PeriodoEntity, { ...columnas, es_actual: is_actual }));
        return comoPeriodo(periodo);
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
            .set({ es_actual: false })
            .where('id != :id', { id })
            .execute();
        }
        const { is_actual, ...resto } = datos;
        const columnas = is_actual === undefined ? resto : { ...resto, es_actual: is_actual };
        const resultado = await manager.createQueryBuilder()
          .update(PeriodoEntity)
          .set(columnas)
          .where('id = :id', { id })
          .execute();
        if (!resultado.affected) return null;
        const periodo = await manager.findOneBy(PeriodoEntity, { id });
        return periodo ? comoPeriodo(periodo) : null;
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
