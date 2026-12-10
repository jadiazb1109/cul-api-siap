export interface TipoRemision {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const TIPO_REMISION_REPOSITORY = Symbol('TIPO_REMISION_REPOSITORY');

export interface TipoRemisionRepository {
  listar(): Promise<TipoRemision[]>;
  listarActivos(): Promise<TipoRemision[]>;
  buscar(id: number): Promise<TipoRemision | null>;
  crear(descripcion: string, activo?: boolean): Promise<TipoRemision>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoRemision | null>;
}
