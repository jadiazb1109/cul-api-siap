export interface Programa {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const PROGRAMA_REPOSITORY = Symbol('PROGRAMA_REPOSITORY');

export interface ProgramaRepository {
  listar(): Promise<Programa[]>;
  listarActivos(): Promise<Programa[]>;
  buscar(id: number): Promise<Programa | null>;
  crear(descripcion: string, activo?: boolean): Promise<Programa>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<Programa | null>;
}
