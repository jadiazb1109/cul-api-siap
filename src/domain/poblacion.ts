export type CategoriaPoblacion = 'PROGRAMA' | 'DEPARTAMENTO';

export interface Poblacion {
  id: number;
  categoria: CategoriaPoblacion;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const POBLACION_REPOSITORY = Symbol('POBLACION_REPOSITORY');

export interface PoblacionRepository {
  listar(): Promise<Poblacion[]>;
  listarActivos(): Promise<Poblacion[]>;
  listarActivosPorCategoria(categoria: CategoriaPoblacion): Promise<Poblacion[]>;
  buscar(id: number): Promise<Poblacion | null>;
  crear(poblacion: Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>): Promise<Poblacion>;
  actualizar(id: number, poblacion: Partial<Omit<Poblacion, 'id' | 'created_at' | 'updated_at'>>): Promise<Poblacion | null>;
}
