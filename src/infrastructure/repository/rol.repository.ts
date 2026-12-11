import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError } from '../../common/errors/aplicacion.errors';
import { Rol, RolRepository as RolRepositoryPort } from '../../domain/rol';
import { RolEntity } from '../db/entities/rol.entity';

@Injectable()
export class RolRepository implements RolRepositoryPort {
  constructor(
    @InjectRepository(RolEntity) private readonly repository: Repository<RolEntity>,
  ) {}

  listar(): Promise<Rol[]> {
    return this.repository.find({ order: { descripcion: 'ASC', id: 'ASC' } });
  }

  listarActivos(): Promise<Rol[]> {
    return this.repository.find({ where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } });
  }

  buscar(id: number): Promise<Rol | null> {
    return this.repository.findOneBy({ id });
  }

  async crear(descripcion: string, activo?: boolean): Promise<Rol> {
    try {
      return await this.repository.save(this.repository.create({ descripcion, activo }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, descripcion: string, activo?: boolean): Promise<Rol | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(RolEntity)
        .set(activo === undefined ? { descripcion } : { descripcion, activo })
        .where('id = :id', { id })
        .returning(['id', 'descripcion', 'activo', 'created_at', 'updated_at'])
        .execute();
      if (!resultado.affected) return null;
      return resultado.raw[0] as Rol;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un rol con esa descripcion');
    }
  }
}
