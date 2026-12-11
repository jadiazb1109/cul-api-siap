export interface TipoDocumento {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const TIPO_DOCUMENTO_REPOSITORY = Symbol('TIPO_DOCUMENTO_REPOSITORY');

export interface TipoDocumentoRepository {
  listar(): Promise<TipoDocumento[]>;
  listarActivos(): Promise<TipoDocumento[]>;
  buscar(id: number): Promise<TipoDocumento | null>;
  crear(descripcion: string, activo?: boolean): Promise<TipoDocumento>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoDocumento | null>;
}
