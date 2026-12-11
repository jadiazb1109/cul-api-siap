import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MotivoSolicitud, MotivoSolicitudRepository as MotivoSolicitudRepositoryPort } from '../../domain/motivo-solicitud';
import { MotivoSolicitudEntity } from '../db/entities/motivo-solicitud.entity';

@Injectable()
export class MotivoSolicitudRepository implements MotivoSolicitudRepositoryPort {
  constructor(@InjectRepository(MotivoSolicitudEntity) private readonly repository: Repository<MotivoSolicitudEntity>) {}

  listar(): Promise<MotivoSolicitud[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<MotivoSolicitud[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<MotivoSolicitud | null> {
    return this.repository.findOneBy({ id });
  }

  crear(descripcion: string, activo?: boolean): Promise<MotivoSolicitud> {
    return this.repository.save(this.repository.create({ descripcion, activo }));
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<MotivoSolicitud | null> {
    const resultado = await this.repository.createQueryBuilder()
      .update(MotivoSolicitudEntity)
      .set(activo === undefined ? { descripcion } : { descripcion, activo })
      .where('id = :id', { id })
      .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
      .execute();
    if (!resultado.affected) return null;
    return resultado.raw[0] as MotivoSolicitud;
  }
}
