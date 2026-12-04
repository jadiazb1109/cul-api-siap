export interface TipoSolicitud {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const TIPO_SOLICITUD_REPOSITORY = Symbol('TIPO_SOLICITUD_REPOSITORY');

export interface TipoSolicitudRepository {
  listar(): Promise<TipoSolicitud[]>;
  listarActivos(): Promise<TipoSolicitud[]>;
  buscar(id: number): Promise<TipoSolicitud | null>;
  crear(descripcion: string, activo?: boolean): Promise<TipoSolicitud>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<TipoSolicitud | null>;
  eliminar(id: number): Promise<boolean>;
}
