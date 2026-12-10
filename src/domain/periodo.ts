export interface Periodo {
  id: number;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  is_actual: boolean;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const PERIODO_REPOSITORY = Symbol('PERIODO_REPOSITORY');

export interface PeriodoRepository {
  listar(): Promise<Periodo[]>;
  listarActivos(): Promise<Periodo[]>;
  buscarActual(): Promise<Periodo | null>;
  buscar(id: number): Promise<Periodo | null>;
  crear(periodo: Omit<Periodo, 'id' | 'created_at' | 'updated_at'>): Promise<Periodo>;
  actualizar(id: number, periodo: Partial<Omit<Periodo, 'id' | 'created_at' | 'updated_at'>>): Promise<Periodo | null>;
}
