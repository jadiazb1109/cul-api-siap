import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { TIPO_REMISION_REPOSITORY, TipoRemision, TipoRemisionRepository } from '../domain/tipo-remision';

@Injectable()
export class TiposRemisionUseCase {
  constructor(
    @Inject(TIPO_REMISION_REPOSITORY) private readonly repository: TipoRemisionRepository,
  ) {}

  listar(): Promise<TipoRemision[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<TipoRemision[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<TipoRemision> {
    const tipo = await this.repository.buscar(id);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de remision no encontrado');
    return tipo;
  }

  crear(descripcion: string, activo?: boolean): Promise<TipoRemision> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoRemision> {
    const tipo = await this.repository.actualizar(id, descripcion, activo);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de remision no encontrado');
    return tipo;
  }
}
