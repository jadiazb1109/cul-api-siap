import { Inject, Injectable } from '@nestjs/common';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import {
  CargoProfesional, DatosProfesional, PROFESIONAL_REPOSITORY, Profesional, ProfesionalRepository, UsuarioProfesional,
} from '../domain/profesional';

@Injectable()
export class ProfesionalesUseCase {
  constructor(
    @Inject(PROFESIONAL_REPOSITORY) private readonly repository: ProfesionalRepository,
  ) {}

  listar(): Promise<Profesional[]> {
    return this.repository.listar();
  }

  listarUsuarios(): Promise<UsuarioProfesional[]> {
    return this.repository.listarUsuarios();
  }

  listarCargos(): Promise<CargoProfesional[]> {
    return this.repository.listarCargos();
  }

  async buscar(id: number): Promise<Profesional> {
    const profesional = await this.repository.buscar(id);
    if (!profesional) throw new RecursoNoEncontradoError('Profesional no encontrado');
    return profesional;
  }

  crear(datos: DatosProfesional): Promise<Profesional> {
    return this.repository.crear(datos);
  }

  async actualizar(id: number, datos: DatosProfesional): Promise<Profesional> {
    const profesional = await this.repository.actualizar(id, datos);
    if (!profesional) throw new RecursoNoEncontradoError('Profesional no encontrado');
    return profesional;
  }
}
