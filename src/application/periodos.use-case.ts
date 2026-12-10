import { Inject, Injectable } from '@nestjs/common';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { PERIODO_REPOSITORY, Periodo, PeriodoRepository } from '../domain/periodo';

@Injectable()
export class PeriodosUseCase {
  constructor(@Inject(PERIODO_REPOSITORY) private readonly repository: PeriodoRepository) {}

  listar(): Promise<Periodo[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Periodo[]> {
    return this.repository.listarActivos();
  }

  async buscarActual(): Promise<Periodo> {
    const periodo = await this.repository.buscarActual();
    if (!periodo) throw new RecursoNoEncontradoError('No existe un periodo actual');
    return periodo;
  }

  async buscar(id: number): Promise<Periodo> {
    const periodo = await this.repository.buscar(id);
    if (!periodo) throw new RecursoNoEncontradoError('Periodo no encontrado');
    return periodo;
  }

  crear(datos: Omit<Periodo, 'id' | 'created_at' | 'updated_at'>): Promise<Periodo> {
    this.validar(datos);
    return this.repository.crear(datos);
  }

  async actualizar(id: number, datos: Partial<Omit<Periodo, 'id' | 'created_at' | 'updated_at'>>): Promise<Periodo> {
    const actual = await this.repository.buscar(id);
    if (!actual) throw new RecursoNoEncontradoError('Periodo no encontrado');
    this.validar({
      descripcion: datos.descripcion ?? actual.descripcion,
      fecha_inicio: datos.fecha_inicio ?? actual.fecha_inicio,
      fecha_fin: datos.fecha_fin ?? actual.fecha_fin,
      is_actual: datos.is_actual ?? actual.is_actual,
      activo: datos.activo ?? actual.activo,
    });
    const periodo = await this.repository.actualizar(id, datos);
    if (!periodo) throw new RecursoNoEncontradoError('Periodo no encontrado');
    return periodo;
  }

  private validar(datos: Omit<Periodo, 'id' | 'created_at' | 'updated_at'>): void {
    if (datos.fecha_fin < datos.fecha_inicio) {
      throw new DatosInvalidosError('La fecha fin debe ser mayor o igual a la fecha inicio');
    }
  }
}
