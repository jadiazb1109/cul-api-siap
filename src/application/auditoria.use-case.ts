import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { LogEntity } from '../infrastructure/db/entities/log.entity';

export type AuditoriaResumen = Pick<LogEntity,
  'id' | 'method' | 'path' | 'status_code' | 'ip_address' | 'created_at'
> & { user_id: number | null; usuario: string | null };
export type AuditoriaDetalle = AuditoriaResumen & Pick<LogEntity, 'user_agent' | 'request_body' | 'response_body' | 'error_body'>;

@Injectable()
export class AuditoriaUseCase {
  constructor(@InjectRepository(LogEntity) private readonly logs: Repository<LogEntity>) {}

  listar(): Promise<AuditoriaResumen[]> {
    return this.consultaResumen().orderBy('log.id', 'DESC').getRawMany<AuditoriaResumen>();
  }

  async buscar(id: number): Promise<AuditoriaDetalle> {
    const log = await this.consultaResumen()
      .addSelect('log.user_agent', 'user_agent')
      .addSelect('log.request_body', 'request_body')
      .addSelect('log.response_body', 'response_body')
      .addSelect('log.error_body', 'error_body')
      .where('log.id = :id', { id })
      .getRawOne<AuditoriaDetalle>();
    if (!log) throw new RecursoNoEncontradoError('Registro de auditoría no encontrado');
    return log;
  }

  private consultaResumen() {
    return this.logs.createQueryBuilder('log')
      .leftJoin('log.usuario', 'usuario')
      .select('log.id', 'id')
      .addSelect('log.usuario_id', 'user_id')
      .addSelect('usuario.usuario', 'usuario')
      .addSelect('log.method', 'method')
      .addSelect('log.path', 'path')
      .addSelect('log.status_code', 'status_code')
      .addSelect('log.ip_address', 'ip_address')
      .addSelect('log.created_at', 'created_at');
  }
}
