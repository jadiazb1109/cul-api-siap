import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PermisosUsuarioUseCase } from '../application/permisos-usuario.use-case';
import { JwtPayload } from './jwt-auth.guard';

export interface PermisoRequerido {
  pagina_id: number;
  codigo: string;
  requiere_configuracion?: boolean;
  solo_codigo?: boolean;
}

const PERMISOS_REQUERIDOS = 'siap:permisos-requeridos';
export const RequierePermiso = (...permisos: PermisoRequerido[]) => SetMetadata(PERMISOS_REQUERIDOS, permisos);

@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permisosUsuario: PermisosUsuarioUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requeridos = this.reflector.getAllAndOverride<PermisoRequerido[]>(PERMISOS_REQUERIDOS, [
      context.getHandler(), context.getClass(),
    ]);
    if (!requeridos?.length) return true;

    const request = context.switchToHttp().getRequest<Request & { usuario: JwtPayload }>();
    const contexto = await this.permisosUsuario.obtener(request.usuario.sub);
    const tiene = (paginaId: number, codigo: string) => contexto.permisos.some(permiso =>
      permiso.pagina_id === paginaId && permiso.codigo === codigo
    );
    const autorizado = requeridos.some(requerido => {
      if (!contexto.paginas_configuradas.includes(requerido.pagina_id)) return !requerido.requiere_configuracion;
      const codigoVer = requerido.codigo.split(':')[0] + ':ver';
      return (requerido.solo_codigo || tiene(requerido.pagina_id, codigoVer)) &&
        tiene(requerido.pagina_id, requerido.codigo);
    });
    if (!autorizado) throw new ForbiddenException('No tiene permiso para realizar esta acción');
    return true;
  }
}
