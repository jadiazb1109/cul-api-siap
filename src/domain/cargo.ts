export interface Cargo {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const CARGO_REPOSITORY = Symbol('CARGO_REPOSITORY');

export interface CargoRepository {
  listar(): Promise<Cargo[]>;
  listarActivos(): Promise<Cargo[]>;
  buscar(id: number): Promise<Cargo | null>;
  crear(descripcion: string, activo?: boolean): Promise<Cargo>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<Cargo | null>;
}
