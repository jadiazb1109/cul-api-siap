export interface MotivoSolicitud {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const MOTIVO_SOLICITUD_REPOSITORY = Symbol('MOTIVO_SOLICITUD_REPOSITORY');

export interface MotivoSolicitudRepository {
  listar(): Promise<MotivoSolicitud[]>;
  listarActivos(): Promise<MotivoSolicitud[]>;
  buscar(id: number): Promise<MotivoSolicitud | null>;
  crear(descripcion: string, activo?: boolean): Promise<MotivoSolicitud>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<MotivoSolicitud | null>;
}
