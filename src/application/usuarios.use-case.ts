import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';
import { RegistroDuplicadoError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';

export interface DatosUsuario {
  usuario: string;
  nombre: string;
  correo: string;
  clave: string;
  tema_dx?: string;
  activo?: boolean;
}

export interface DatosActualizarUsuario {
  usuario?: string;
  nombre?: string;
  correo?: string;
  clave?: string;
  tema_dx?: string;
  activo?: boolean;
}

@Injectable()
export class UsuariosUseCase {
  constructor(
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
  ) {}

  listar(): Promise<UsuarioEntity[]> {
    return this.usuarios.find({ order: { id: 'ASC' } });
  }

  listarActivos(): Promise<UsuarioEntity[]> {
    return this.usuarios.find({ where: { activo: true }, order: { id: 'ASC' } });
  }

  async buscar(id: number): Promise<UsuarioEntity> {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');
    return usuario;
  }

  async crear(datos: DatosUsuario): Promise<UsuarioEntity> {
    try {
      const clave = await bcrypt.hash(datos.clave, 12);
      return await this.usuarios.save(this.usuarios.create({
        ...datos,
        clave,
        activo: datos.activo ?? true,
      }));
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  async actualizar(id: number, datos: DatosActualizarUsuario): Promise<UsuarioEntity> {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new RecursoNoEncontradoError('Usuario no encontrado');

    try {
      const cambios = { ...datos } as Partial<UsuarioEntity>;
      if (datos.clave) cambios.clave = await bcrypt.hash(datos.clave, 12);
      await this.usuarios.update(id, cambios);
      const actualizado = await this.usuarios.findOneBy({ id });
      if (!actualizado) throw new RecursoNoEncontradoError('Usuario no encontrado');
      return actualizado;
    } catch (error) {
      this.lanzarSiDuplicado(error);
      throw error;
    }
  }

  private lanzarSiDuplicado(error: unknown): void {
    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
      throw new RegistroDuplicadoError('Ya existe un usuario con ese usuario o correo');
    }
  }
}
