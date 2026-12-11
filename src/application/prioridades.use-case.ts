import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { PRIORIDAD_REPOSITORY, Prioridad, PrioridadRepository } from '../domain/prioridad';

@Injectable()
export class PrioridadesUseCase {
  constructor(
    @Inject(PRIORIDAD_REPOSITORY) private readonly repository: PrioridadRepository,
  ) {}

  listar(): Promise<Prioridad[]> {
    return this.repository.listar();
  }

  listarActivas(): Promise<Prioridad[]> {
    return this.repository.listarActivas();
  }

  async buscar(id: number): Promise<Prioridad> {
    const prioridad = await this.repository.buscar(id);
    if (!prioridad) throw new RecursoNoEncontradoError('Prioridad no encontrada');
    return prioridad;
  }

  crear(descripcion: string, activo?: boolean): Promise<Prioridad> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Prioridad> {
    const prioridad = await this.repository.actualizar(id, descripcion, activo);
    if (!prioridad) throw new RecursoNoEncontradoError('Prioridad no encontrada');
    return prioridad;
  }
}
