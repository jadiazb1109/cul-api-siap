import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { TIPO_DOCUMENTO_REPOSITORY, TipoDocumento, TipoDocumentoRepository } from '../domain/tipo-documento';

@Injectable()
export class TiposDocumentoUseCase {
  constructor(
    @Inject(TIPO_DOCUMENTO_REPOSITORY) private readonly repository: TipoDocumentoRepository,
  ) {}

  listar(): Promise<TipoDocumento[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<TipoDocumento[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<TipoDocumento> {
    const tipo = await this.repository.buscar(id);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de documento no encontrado');
    return tipo;
  }

  crear(descripcion: string, activo?: boolean): Promise<TipoDocumento> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoDocumento> {
    const tipo = await this.repository.actualizar(id, descripcion, activo);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de documento no encontrado');
    return tipo;
  }
}
