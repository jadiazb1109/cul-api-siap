export interface Prioridad {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const PRIORIDAD_REPOSITORY = Symbol('PRIORIDAD_REPOSITORY');

export interface PrioridadRepository {
  listar(): Promise<Prioridad[]>;
  listarActivas(): Promise<Prioridad[]>;
  buscar(id: number): Promise<Prioridad | null>;
  crear(descripcion: string, activo?: boolean): Promise<Prioridad>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<Prioridad | null>;
}
