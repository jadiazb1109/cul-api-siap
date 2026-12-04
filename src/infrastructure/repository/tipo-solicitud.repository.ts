import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { TipoSolicitud, TipoSolicitudRepository as TipoSolicitudRepositoryPort } from '../../domain/tipo-solicitud';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { TipoSolicitudEntity } from '../db/entities/tipo-solicitud.entity';

@Injectable()
export class TipoSolicitudRepository implements TipoSolicitudRepositoryPort {
  constructor(
    @InjectRepository(TipoSolicitudEntity) private readonly repository: Repository<TipoSolicitudEntity>,
  ) {}

  listar(): Promise<TipoSolicitud[]> {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  listarActivos(): Promise<TipoSolicitud[]> {
    return this.repository.find({ where: { activo: true }, order: { id: 'ASC' } });
  }

  buscar(id: number): Promise<TipoSolicitud | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(descripcion: string, activo?: boolean): Promise<TipoSolicitud> {
    try {
      return await this.repository.save(this.repository.create({ descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoSolicitud | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(TipoSolicitudEntity)
        .set(activo === undefined ? { descripcion } : { descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      const [tipo]: TipoSolicitud[] = resultado.raw;
      return tipo;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async eliminar(id: number): Promise<boolean> {
    const resultado = await this.repository.delete(id);
    return (resultado.affected ?? 0) > 0;
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un tipo de solicitud con esa descripción');
    }
  }
}
