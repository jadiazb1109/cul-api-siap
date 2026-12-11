import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { MOTIVO_SOLICITUD_REPOSITORY, MotivoSolicitud, MotivoSolicitudRepository } from '../domain/motivo-solicitud';

@Injectable()
export class MotivosSolicitudUseCase {
  constructor(@Inject(MOTIVO_SOLICITUD_REPOSITORY) private readonly repository: MotivoSolicitudRepository) {}

  listar(): Promise<MotivoSolicitud[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<MotivoSolicitud[]> {
    return this.repository.listarActivos();
  }

  async buscar(id: number): Promise<MotivoSolicitud> {
    const motivo = await this.repository.buscar(id);
    if (!motivo) throw new RecursoNoEncontradoError('Motivo de solicitud no encontrado');
    return motivo;
  }

  crear(descripcion: string, activo?: boolean): Promise<MotivoSolicitud> {
    return this.repository.crear(descripcion, activo);
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<MotivoSolicitud> {
    const motivo = await this.repository.actualizar(id, descripcion, activo);
    if (!motivo) throw new RecursoNoEncontradoError('Motivo de solicitud no encontrado');
    return motivo;
  }
}
