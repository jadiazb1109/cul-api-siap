import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import {
  TIPO_IDENTIFICACION_REPOSITORY,
  TipoIdentificacion,
  TipoIdentificacionRepository,
} from '../domain/tipo-identificacion';

@Injectable()
export class TiposIdentificacionUseCase {
  constructor(
    @Inject(TIPO_IDENTIFICACION_REPOSITORY) private readonly repository: TipoIdentificacionRepository,
  ) {}

  listar(): Promise<TipoIdentificacion[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<TipoIdentificacion[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<TipoIdentificacion> {
    const tipo = await this.repository.buscar(id);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de identificacion no encontrado');
    return tipo;
  }

  crear(abreviatura: string, descripcion: string, activo?: boolean): Promise<TipoIdentificacion> {
    return this.repository.crear(abreviatura, descripcion, activo);
  }

  async actualizar(
    id: number,
    abreviatura: string,
    descripcion: string,
    activo?: boolean,
  ): Promise<TipoIdentificacion> {
    const tipo = await this.repository.actualizar(id, abreviatura, descripcion, activo);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de identificacion no encontrado');
    return tipo;
  }
}
