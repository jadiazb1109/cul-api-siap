import { Inject, Injectable } from '@nestjs/common';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { CategoriaPoblacion, POBLACION_REPOSITORY, Poblacion, PoblacionRepository } from '../domain/poblacion';

@Injectable()
export class PoblacionesUseCase {
  constructor(@Inject(POBLACION_REPOSITORY) private readonly repository: PoblacionRepository) {}

  listar(): Promise<Poblacion[]> {
    return this.repository.listar();
  }

  listarActivos(): Promise<Poblacion[]> {
    return this.repository.listarActivos();
  }

  listarActivosPorCategoria(categoria: CategoriaPoblacion): Promise<Poblacion[]> {
    this.validarCategoria(categoria);
    return this.repository.listarActivosPorCategoria(categoria);
  }

  async buscar(id: number): Promise<Poblacion> {
    const poblacion = await this.repository.buscar(id);
    if (!poblacion) throw new RecursoNoEncontradoError('Poblacion no encontrada');
    return poblacion;
  }

  crear(datos: Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>): Promise<Poblacion> {
    this.validarCategoria(datos.categoria);
    return this.repository.crear(datos);
  }

  async actualizar(
    id: number,
    datos: Partial<Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<Poblacion> {
    if (datos.categoria) this.validarCategoria(datos.categoria);
    const poblacion = await this.repository.actualizar(id, datos);
    if (!poblacion) throw new RecursoNoEncontradoError('Poblacion no encontrada');
    return poblacion;
  }

  private validarCategoria(categoria: CategoriaPoblacion): void {
    if (categoria !== 'PROGRAMA' && categoria !== 'DEPARTAMENTO') {
      throw new DatosInvalidosError('La categoria debe ser PROGRAMA o DEPARTAMENTO');
    }
  }
}
