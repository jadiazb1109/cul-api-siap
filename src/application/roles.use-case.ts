import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { ROL_REPOSITORY, Rol, RolRepository } from '../domain/rol';

@Injectable()
export class RolesUseCase {
  constructor(@Inject(ROL_REPOSITORY) private readonly repository: RolRepository) {}

  listar(): Promise<Rol[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Rol[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<Rol> {
    const rol = await this.repository.buscar(id);
    if (!rol) throw new RecursoNoEncontradoError('Rol no encontrado');
    return rol;
  }

  crear(descripcion: string, activo?: boolean): Promise<Rol> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Rol> {
    const rol = await this.repository.actualizar(id, descripcion, activo);
    if (!rol) throw new RecursoNoEncontradoError('Rol no encontrado');
    return rol;
  }
}
