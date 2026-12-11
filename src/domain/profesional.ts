export interface Profesional {
  id: number;
  usuario_id: number;
  cargo_id: number;
  activo: boolean;
  usuario: string;
  nombre: string;
  correo: string;
  usuario_activo: boolean;
  cargo: string;
  cargo_activo: boolean;
}

export interface DatosProfesional {
  usuario_id: number;
  cargo_id: number;
  activo?: boolean;
}

export interface UsuarioProfesional {
  id: number;
  usuario: string;
  nombre: string;
  correo: string;
  activo: boolean;
}

export interface CargoProfesional {
  id: number;
  descripcion: string;
  activo: boolean;
}

export const PROFESIONAL_REPOSITORY = Symbol('PROFESIONAL_REPOSITORY');

export interface ProfesionalRepository {
  listar(): Promise<Profesional[]>;
  buscar(id: number): Promise<Profesional | null>;
  crear(datos: DatosProfesional): Promise<Profesional>;
  actualizar(id: number, datos: DatosProfesional): Promise<Profesional | null>;
  listarUsuarios(): Promise<UsuarioProfesional[]>;
  listarCargos(): Promise<CargoProfesional[]>;
}
