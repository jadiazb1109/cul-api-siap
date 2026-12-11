import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { CARGO_REPOSITORY, Cargo, CargoRepository } from '../domain/cargo';

@Injectable()
export class CargosUseCase {
  constructor(
    @Inject(CARGO_REPOSITORY) private readonly repository: CargoRepository,
  ) {}

  listar(): Promise<Cargo[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Cargo[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<Cargo> {
    const cargo = await this.repository.buscar(id);
    if (!cargo) throw new RecursoNoEncontradoError('Cargo no encontrado');
    return cargo;
  }

  crear(descripcion: string, activo?: boolean): Promise<Cargo> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Cargo> {
    const cargo = await this.repository.actualizar(id, descripcion, activo);
    if (!cargo) throw new RecursoNoEncontradoError('Cargo no encontrado');
    return cargo;
  }
}
