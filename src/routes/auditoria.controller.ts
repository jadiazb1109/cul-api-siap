import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuditoriaDetalle, AuditoriaResumen, AuditoriaUseCase } from '../application/auditoria.use-case';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermisosGuard, RequierePermiso } from '../auth/permisos.guard';
import { AuditoriaIdDto } from './dto/auditoria.dto';
import { ApiAuditoria, ApiBuscarAuditoria, ApiListarAuditoria } from '../swagger/auditoria.swagger';

@Controller('admin/auditoria')
@ApiAuditoria()
@ApiBearerAuth('bearer')
@ApiUnauthorizedResponse({ description: 'Token no proporcionado, inválido o expirado' })
@UseGuards(JwtAuthGuard, PermisosGuard)
export class AuditoriaController {
  constructor(private readonly useCase: AuditoriaUseCase) {}

  @Get()
  @RequierePermiso({ pagina_id: 3, codigo: 'auditoria:ver' })
  @ApiListarAuditoria()
  listar(): Promise<AuditoriaResumen[]> {
    return this.useCase.listar();
  }

  @Get(':id')
  @RequierePermiso({ pagina_id: 3, codigo: 'auditoria:consultar' })
  @ApiBuscarAuditoria()
  buscar(@Param() params: AuditoriaIdDto): Promise<AuditoriaDetalle> {
    return this.useCase.buscar(params.id);
  }
}
