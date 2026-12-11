import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { PermisoEntity } from '../infrastructure/db/entities/permiso.entity';
import { RolPermisoEntity } from '../infrastructure/db/entities/rol-permiso.entity';
import { RolEntity } from '../infrastructure/db/entities/rol.entity';

export interface PermisoResumen {
  id: number;
  pagina_id: number;
  codigo: string;
  descripcion: string;
  activo: boolean;
}

export interface PermisoActivoResumen extends PermisoResumen {
  pagina: { titulo: string };
}

@Injectable()
export class RolesPermisosUseCase {
  constructor(
    @InjectRepository(RolPermisoEntity) private readonly rolesPermisos: Repository<RolPermisoEntity>,
    @InjectRepository(RolEntity) private readonly roles: Repository<RolEntity>,
    @InjectRepository(PermisoEntity) private readonly permisos: Repository<PermisoEntity>,
  ) {}

  async listarPermisosPorRol(rolId: number): Promise<PermisoResumen[]> {
    if (!(await this.roles.findOneBy({ id: rolId }))) {
      throw new RecursoNoEncontradoError('Rol no encontrado');
    }
    const asignaciones = await this.rolesPermisos.find({
      where: { rol_id: rolId },
      relations: ['permiso'],
      order: { permiso: { pagina: { titulo: 'ASC' }, codigo: 'ASC', id: 'ASC' } },
    });
    return asignaciones
      .map(({ permiso }) => permiso)
      .filter((permiso): permiso is PermisoEntity => !!permiso)
      .map(({ id, pagina_id, codigo, descripcion, activo }) =>
        ({ id, pagina_id, codigo, descripcion, activo }),
      );
  }

  async asignarPermisos(rolId: number, permisoIds: number[]): Promise<PermisoResumen[]> {
    if (!(await this.roles.findOneBy({ id: rolId }))) {
      throw new RecursoNoEncontradoError('Rol no encontrado');
    }

    const permisosEncontrados = await this.permisos.find({
      where: { id: In(permisoIds) },
      order: { pagina: { titulo: 'ASC' }, codigo: 'ASC', id: 'ASC' },
    });
    if (permisosEncontrados.length !== permisoIds.length) {
      throw new RecursoNoEncontradoError('Uno o mas permisos no fueron encontrados');
    }

    await this.rolesPermisos.manager.transaction(async (manager) => {
      await manager.delete(RolPermisoEntity, { rol_id: rolId });
      if (permisoIds.length > 0) {
        await manager.save(
          RolPermisoEntity,
          permisoIds.map((permiso_id) => manager.create(RolPermisoEntity, { rol_id: rolId, permiso_id })),
        );
      }
    });

    return permisosEncontrados
      .map(({ id, pagina_id, codigo, descripcion, activo }) =>
        ({ id, pagina_id, codigo, descripcion, activo }),
      );
  }

  listarPermisosActivos(): Promise<PermisoActivoResumen[]> {
    return this.permisos.find({
      where: { activo: true },
      relations: { pagina: true },
      order: { pagina: { titulo: 'ASC' }, codigo: 'ASC', id: 'ASC' },
    }).then((permisos) => permisos.map(({ id, pagina_id, pagina, codigo, descripcion, activo }) =>
      ({ id, pagina_id, pagina: { titulo: pagina.titulo }, codigo, descripcion, activo }),
    ));
  }
}
