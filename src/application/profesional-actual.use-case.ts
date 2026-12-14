import { ForbiddenException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { SolicitudesAsesoriaUseCase } from './solicitudes-asesoria.use-case';
import { SolicitudesCitasUseCase } from './solicitudes-citas.use-case';

@Injectable()
export class ProfesionalActualUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly solicitudes: SolicitudesAsesoriaUseCase,
    private readonly citas: SolicitudesCitasUseCase,
  ) {}

  private async exigirProfesional(usuarioId: number): Promise<void> {
    if (!await this.dataSource.getRepository(ProfesionalEntity).existsBy({ usuario_id: usuarioId, activo: true })) {
      throw new ForbiddenException('Su usuario no tiene un profesional activo asociado.');
    }
  }

  async listarSolicitudes(usuarioId: number) {
    await this.exigirProfesional(usuarioId);
    return this.solicitudes.listarProfesional(usuarioId);
  }

  async listarCitas(usuarioId: number) {
    await this.exigirProfesional(usuarioId);
    return this.citas.listarProfesional(usuarioId);
  }
}
