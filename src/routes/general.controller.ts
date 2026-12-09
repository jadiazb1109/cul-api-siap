import { Controller, Get } from '@nestjs/common';
import { TiposSolicitudUseCase } from '../application/tipos-solicitud.use-case';
import { ApiGeneral } from '../swagger/general.swagger';
import { ApiListarTiposSolicitudActivos } from '../swagger/tipos-solicitud.swagger';
import { TipoSolicitudRespuestaDto } from './dto/tipo-solicitud.dto';

@Controller('general')
@ApiGeneral()
export class GeneralController {
  constructor(private readonly tiposSolicitudUseCase: TiposSolicitudUseCase) {}

  @Get('tipos-solicitud-activos')
  @ApiListarTiposSolicitudActivos()
  async listarTiposSolicitudActivos(): Promise<TipoSolicitudRespuestaDto[]> {
    const tipos = await this.tiposSolicitudUseCase.listarActivos();
    return tipos.map(({ id, descripcion, activo }) => ({ id, descripcion, activo }));
  }
}
