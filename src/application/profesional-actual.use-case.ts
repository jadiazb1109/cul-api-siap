import { ForbiddenException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProfesionalEntity } from '../infrastructure/db/entities/profesional.entity';
import { SolicitudesAsesoriaUseCase } from './solicitudes-asesoria.use-case';
import { SolicitudesCitasUseCase } from './solicitudes-citas.use-case';
import { ExpedientesCitasUseCase } from './expedientes-citas.use-case';

@Injectable()
export class ProfesionalActualUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly solicitudes: SolicitudesAsesoriaUseCase,
    private readonly citas: SolicitudesCitasUseCase,
    private readonly citasExpediente: ExpedientesCitasUseCase,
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
    const [solicitudes, expedientes]: [{ id: number; fecha_inicio: string }[], { fecha_inicio: string }[]] = await Promise.all([
      this.citas.listarProfesional(usuarioId), this.citasExpediente.listarProfesional(usuarioId),
    ]);
    return [
      ...solicitudes.map(cita => ({ ...cita, origen: 'solicitud', clave: `solicitud-${cita.id}` })),
      ...expedientes,
    ].sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio));
  }
}
