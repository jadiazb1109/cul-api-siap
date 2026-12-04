import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { TIPO_SOLICITUD_REPOSITORY, TipoSolicitud, TipoSolicitudRepository } from '../domain/tipo-solicitud';

@Injectable()
export class TiposSolicitudUseCase {
  constructor(
    @Inject(TIPO_SOLICITUD_REPOSITORY) private readonly repository: TipoSolicitudRepository,
  ) {}

  listar(): Promise<TipoSolicitud[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<TipoSolicitud[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<TipoSolicitud> {
    const tipo = await this.repository.buscar(id);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de solicitud no encontrado');
    return tipo;
  }

  crear(descripcion: string, activo?: boolean): Promise<TipoSolicitud> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoSolicitud> {
    const tipo = await this.repository.actualizar(id, descripcion, activo);
    if (!tipo) throw new RecursoNoEncontradoError('Tipo de solicitud no encontrado');
    return tipo;
  }

  async eliminar(id: number): Promise<void> {
    if (!(await this.repository.eliminar(id))) {
      throw new RecursoNoEncontradoError('Tipo de solicitud no encontrado');
    }
  }
}
