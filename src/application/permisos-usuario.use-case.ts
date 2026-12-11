import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PermisoEntity } from '../infrastructure/db/entities/permiso.entity';
import { RolPermisoEntity } from '../infrastructure/db/entities/rol-permiso.entity';
import { UsuarioRolEntity } from '../infrastructure/db/entities/usuario-rol.entity';

export interface PermisoUsuario {
  pagina_id: number;
  codigo: string;
}

export interface PermisosUsuario {
  paginas_configuradas: number[];
  permisos: PermisoUsuario[];
}

@Injectable()
export class PermisosUsuarioUseCase {
  constructor(
    @InjectRepository(PermisoEntity) private readonly permisos: Repository<PermisoEntity>,
    @InjectRepository(UsuarioRolEntity) private readonly usuariosRoles: Repository<UsuarioRolEntity>,
  ) {}

  async obtener(usuarioId: number): Promise<PermisosUsuario> {
    const [paginas, permisos] = await Promise.all([
      this.permisos.createQueryBuilder('permiso')
        .select('permiso.pagina_id', 'pagina_id')
        .distinct(true)
        .getRawMany<{ pagina_id: number }>(),
      this.usuariosRoles.createQueryBuilder('usuarioRol')
        .innerJoin('usuarioRol.rol', 'rol', 'rol.activo = :activo', { activo: true })
        .innerJoin(RolPermisoEntity, 'rolPermiso', 'rolPermiso.rol_id = rol.id')
        .innerJoin(PermisoEntity, 'permiso', 'permiso.id = rolPermiso.permiso_id AND permiso.activo = :activo')
        .select('permiso.pagina_id', 'pagina_id')
        .addSelect('permiso.codigo', 'codigo')
        .where('usuarioRol.usuario_id = :usuarioId', { usuarioId })
        .distinct(true)
        .orderBy('permiso.pagina_id', 'ASC')
        .addOrderBy('permiso.codigo', 'ASC')
        .getRawMany<PermisoUsuario>(),
    ]);

    return { paginas_configuradas: paginas.map(pagina => pagina.pagina_id), permisos };
  }
}
