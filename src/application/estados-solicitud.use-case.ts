import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { ESTADO_SOLICITUD_REPOSITORY, EstadoSolicitud, EstadoSolicitudRepository } from '../domain/estado-solicitud';

@Injectable()
export class EstadosSolicitudUseCase {
  constructor(@Inject(ESTADO_SOLICITUD_REPOSITORY) private readonly repository: EstadoSolicitudRepository) {}

  listar(): Promise<EstadoSolicitud[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<EstadoSolicitud[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<EstadoSolicitud> {
    const estado = await this.repository.buscar(id);
    if (!estado) throw new RecursoNoEncontradoError('Estado de solicitud no encontrado');
    return estado;
  }

  crear(descripcion: string, activo?: boolean): Promise<EstadoSolicitud> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<EstadoSolicitud> {
    const estado = await this.repository.actualizar(id, descripcion, activo);
    if (!estado) throw new RecursoNoEncontradoError('Estado de solicitud no encontrado');
    return estado;
  }
}
