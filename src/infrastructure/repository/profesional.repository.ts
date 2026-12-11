import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { DatosInvalidosError, RegistroDuplicadoError, RecursoNoEncontradoError } from '../../common/errors/aplicacion.errors';
import {
  CargoProfesional, DatosProfesional, Profesional, ProfesionalRepository as ProfesionalRepositoryPort, UsuarioProfesional,
} from '../../domain/profesional';
import { CargoEntity } from '../db/entities/cargo.entity';
import { ProfesionalEntity } from '../db/entities/profesional.entity';
import { UsuarioEntity } from '../db/entities/usuario.entity';

@Injectable()
export class ProfesionalRepository implements ProfesionalRepositoryPort {
  constructor(
    @InjectRepository(ProfesionalEntity) private readonly repository: Repository<ProfesionalEntity>,
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(CargoEntity) private readonly cargos: Repository<CargoEntity>,
  ) {}

  async listar(): Promise<Profesional[]> {
    const profesionales = await this.repository.find({
      relations: { usuario: true, cargo: true },
      select: {
        id: true, usuario_id: true, cargo_id: true, activo: true,
        usuario: { id: true, usuario: true, nombre: true, correo: true, activo: true },
        cargo: { id: true, descripcion: true, activo: true },
      },
      order: { usuario: { nombre: 'ASC' }, id: 'ASC' },
    });
    return profesionales.map(profesional => this.mapear(profesional));
  }

  async buscar(id: number): Promise<Profesional | null> {
    const profesional = await this.repository.findOne({
      where: { id },
      relations: { usuario: true, cargo: true },
      select: {
        id: true, usuario_id: true, cargo_id: true, activo: true,
        usuario: { id: true, usuario: true, nombre: true, correo: true, activo: true },
        cargo: { id: true, descripcion: true, activo: true },
      },
    });
    return profesional ? this.mapear(profesional) : null;
  }

  listarUsuarios(): Promise<UsuarioProfesional[]> {
    return this.usuarios.find({
      select: { id: true, usuario: true, nombre: true, correo: true, activo: true },
      order: { nombre: 'ASC', id: 'ASC' },
    });
  }

  listarCargos(): Promise<CargoProfesional[]> {
    return this.cargos.find({
      select: { id: true, descripcion: true, activo: true },
      order: { descripcion: 'ASC', id: 'ASC' },
    });
  }

  async crear(datos: DatosProfesional): Promise<Profesional> {
    try {
      const creado = await this.repository.save(this.repository.create(datos));
      const profesional = await this.buscar(creado.id);
      if (!profesional) throw new RecursoNoEncontradoError('Profesional no encontrado');
      return profesional;
    } catch (error) {
      this.lanzarErrorRelacion(error);
      throw error;
    }
  }

  async actualizar(id: number, datos: DatosProfesional): Promise<Profesional | null> {
    try {
      const resultado = await this.repository.createQueryBuilder()
        .update(ProfesionalEntity)
        .set(datos.activo === undefined
          ? { usuario_id: datos.usuario_id, cargo_id: datos.cargo_id }
          : datos)
        .where('id = :id', { id })
        .execute();
      if (!resultado.affected) return null;
      return this.buscar(id);
    } catch (error) {
      this.lanzarErrorRelacion(error);
      throw error;
    }
  }

  private mapear(profesional: ProfesionalEntity): Profesional {
    return {
      id: profesional.id,
      usuario_id: profesional.usuario_id,
      cargo_id: profesional.cargo_id,
      activo: profesional.activo,
      usuario: profesional.usuario.usuario,
      nombre: profesional.usuario.nombre,
      correo: profesional.usuario.correo,
      usuario_activo: profesional.usuario.activo,
      cargo: profesional.cargo.descripcion,
      cargo_activo: profesional.cargo.activo,
    };
  }

  private lanzarErrorRelacion(error: unknown): void {
    if (!(error instanceof QueryFailedError)) return;
    const driverError = error.driverError as { code?: string; constraint?: string };
    if (driverError.code === '23505' && driverError.constraint === 'uq_profesionales_usuario') {
      throw new RegistroDuplicadoError('El usuario ya tiene un profesional registrado');
    }
    if (driverError.code === '23503' && driverError.constraint === 'fk_profesionales_usuario') {
      throw new DatosInvalidosError('El usuario seleccionado no existe');
    }
    if (driverError.code === '23503' && driverError.constraint === 'fk_profesionales_cargo') {
      throw new DatosInvalidosError('El cargo seleccionado no existe');
    }
  }
}
