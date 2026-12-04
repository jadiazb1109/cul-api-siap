import { Controller, Get } from '@nestjs/common';
import { TiposSolicitudUseCase } from '../application/tipos-solicitud.use-case';
import { ApiGeneral } from '../swagger/general.swagger';
import { ApiListarTiposSolicitudActivos } from '../swagger/tipos-solicitud.swagger';

@Controller('general')
@ApiGeneral()
export class GeneralController {
  constructor(private readonly tiposSolicitudUseCase: TiposSolicitudUseCase) {}

  @Get('tipos-solicitud-activos')
  @ApiListarTiposSolicitudActivos()
  listarTiposSolicitudActivos() {
    return this.tiposSolicitudUseCase.listarActivos();
  }
}
