import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EstadoSolicitud, EstadoSolicitudRepository as EstadoSolicitudRepositoryPort } from '../../domain/estado-solicitud';
import { EstadoSolicitudEntity } from '../db/entities/estado-solicitud.entity';

@Injectable()
export class EstadoSolicitudRepository implements EstadoSolicitudRepositoryPort {
  constructor(@InjectRepository(EstadoSolicitudEntity) private readonly repository: Repository<EstadoSolicitudEntity>) {}

  listar(): Promise<EstadoSolicitud[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<EstadoSolicitud[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<EstadoSolicitud | null> {
    return this.repository.findOneBy({ id });
  }

  crear(descripcion: string, activo?: boolean): Promise<EstadoSolicitud> {
    return this.repository.save(this.repository.create({ descripcion, activo }));
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<EstadoSolicitud | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(EstadoSolicitudEntity)
      .set(activo === undefined ? { descripcion } : { descripcion, activo })
      .where('id = :id', { id })
      .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as EstadoSolicitud;
  }
}
