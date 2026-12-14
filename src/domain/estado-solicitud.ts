export interface EstadoSolicitud {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const ESTADO_SOLICITUD_REPOSITORY = Symbol('ESTADO_SOLICITUD_REPOSITORY');

export interface EstadoSolicitudRepository {
  listar(): Promise<EstadoSolicitud[]>;
  listarActivos(): Promise<EstadoSolicitud[]>;
  buscar(id: number): Promise<EstadoSolicitud | null>;
  crear(descripcion: string, activo?: boolean): Promise<EstadoSolicitud>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<EstadoSolicitud | null>;
}
