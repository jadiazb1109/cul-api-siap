export interface Departamento {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const DEPARTAMENTO_REPOSITORY = Symbol('DEPARTAMENTO_REPOSITORY');

export interface DepartamentoRepository {
  listar(): Promise<Departamento[]>;
  listarActivos(): Promise<Departamento[]>;
  buscar(id: number): Promise<Departamento | null>;
  crear(descripcion: string, activo?: boolean): Promise<Departamento>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<Departamento | null>;
}
