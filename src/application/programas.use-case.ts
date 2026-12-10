import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { PROGRAMA_REPOSITORY, Programa, ProgramaRepository } from '../domain/programa';

@Injectable()
export class ProgramasUseCase {
  constructor(
    @Inject(PROGRAMA_REPOSITORY) private readonly repository: ProgramaRepository,
  ) {}

  listar(): Promise<Programa[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Programa[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<Programa> {
    const programa = await this.repository.buscar(id);
    if (!programa) throw new RecursoNoEncontradoError('Programa no encontrado');
    return programa;
  }

  crear(descripcion: string, activo?: boolean): Promise<Programa> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Programa> {
    const programa = await this.repository.actualizar(id, descripcion, activo);
    if (!programa) throw new RecursoNoEncontradoError('Programa no encontrado');
    return programa;
  }
}
