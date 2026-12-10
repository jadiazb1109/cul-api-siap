import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { DEPARTAMENTO_REPOSITORY, Departamento, DepartamentoRepository } from '../domain/departamento';

@Injectable()
export class DepartamentosUseCase {
  constructor(
    @Inject(DEPARTAMENTO_REPOSITORY) private readonly repository: DepartamentoRepository,
  ) {}

  listar(): Promise<Departamento[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Departamento[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<Departamento> {
    const departamento = await this.repository.buscar(id);
    if (!departamento) throw new RecursoNoEncontradoError('Departamento no encontrado');
    return departamento;
  }

  crear(descripcion: string, activo?: boolean): Promise<Departamento> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Departamento> {
    const departamento = await this.repository.actualizar(id, descripcion, activo);
    if (!departamento) throw new RecursoNoEncontradoError('Departamento no encontrado');
    return departamento;
  }
}
