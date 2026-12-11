import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { RolEntity } from '../infrastructure/db/entities/rol.entity';
import { UsuarioRolEntity } from '../infrastructure/db/entities/usuario-rol.entity';
import { UsuarioEntity } from '../infrastructure/db/entities/usuario.entity';

@Injectable()
export class UsuariosRolesUseCase {
  constructor(
    @InjectRepository(UsuarioRolEntity) private readonly usuariosRoles: Repository<UsuarioRolEntity>,
    @InjectRepository(UsuarioEntity) private readonly usuarios: Repository<UsuarioEntity>,
    @InjectRepository(RolEntity) private readonly roles: Repository<RolEntity>,
  ) {}

  async listarUsuariosPorRol(rolId: number): Promise<UsuarioResumen[]> {
    if (!(await this.roles.findOneBy({ id: rolId }))) {
      throw new RecursoNoEncontradoError('Rol no encontrado');
    }
    const asignaciones = await this.usuariosRoles.find({
      where: { rol_id: rolId },
      relations: ['usuario'],
      order: { usuario_id: 'ASC' },
    });
    return asignaciones
      .map(({ usuario }) => usuario)
      .filter((usuario): usuario is UsuarioEntity => !!usuario)
      .map(({ id, usuario, nombre, correo, activo }) => ({ id, usuario, nombre, correo, activo }));
  }

  async listarRolesPorUsuario(usuarioId: number): Promise<RolResumen[]> {
    if (!(await this.usuarios.findOneBy({ id: usuarioId }))) {
      throw new RecursoNoEncontradoError('Usuario no encontrado');
    }
    const asignaciones = await this.usuariosRoles.find({
      where: { usuario_id: usuarioId },
      relations: ['rol'],
      order: { rol: { descripcion: 'ASC', id: 'ASC' } },
    });
    return asignaciones
      .map(({ rol }) => rol)
      .filter((rol): rol is RolEntity => !!rol)
      .map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }

  async asignarRoles(usuarioId: number, rolIds: number[]): Promise<RolResumen[]> {
    if (!(await this.usuarios.findOneBy({ id: usuarioId }))) {
      throw new RecursoNoEncontradoError('Usuario no encontrado');
    }

    const rolesEncontrados = await this.roles.findBy({ id: In(rolIds) });
    if (rolesEncontrados.length !== rolIds.length) {
      throw new RecursoNoEncontradoError('Uno o mas roles no fueron encontrados');
    }

    await this.usuariosRoles.manager.transaction(async (manager) => {
      await manager.delete(UsuarioRolEntity, { usuario_id: usuarioId });
      if (rolIds.length > 0) {
        await manager.save(
          UsuarioRolEntity,
          rolIds.map((rol_id) => manager.create(UsuarioRolEntity, { usuario_id: usuarioId, rol_id })),
        );
      }
    });

    return rolesEncontrados
      .sort((a, b) => a.id - b.id)
      .map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }
}

export interface UsuarioResumen {
  id: number;
  usuario: string;
  nombre: string;
  correo: string;
  activo: boolean;
}

export interface RolResumen {
  id: number;
  descripcion: string;
  activo: boolean;
}
