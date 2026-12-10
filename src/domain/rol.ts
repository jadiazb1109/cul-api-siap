export interface Rol {
  id: number;
  descripcion: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export const ROL_REPOSITORY = Symbol('ROL_REPOSITORY');

export interface RolRepository {
  listar(): Promise<Rol[]>;
  listarActivos(): Promise<Rol[]>;
  buscar(id: number): Promise<Rol | null>;
  crear(descripcion: string, activo?: boolean): Promise<Rol>;
  actualizar(id: number, descripcion: string, activo?: boolean): Promise<Rol | null>;
}
