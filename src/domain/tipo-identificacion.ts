export interface TipoIdentificacion {
  id: number;
  abreviatura: string;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const TIPO_IDENTIFICACION_REPOSITORY = Symbol('TIPO_IDENTIFICACION_REPOSITORY');

export interface TipoIdentificacionRepository {
  listar(): Promise<TipoIdentificacion[]>;
  listarActivos(): Promise<TipoIdentificacion[]>;
  buscar(id: number): Promise<TipoIdentificacion | null>;
  crear(abreviatura: string, descripcion: string, activo?: boolean): Promise<TipoIdentificacion>;
  actualizar(id: number, abreviatura: string, descripcion: string, activo?: boolean): Promise<TipoIdentificacion | null>;
}
