import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { normalizarMayusculas } from '../../common/normalizar-mayusculas';

export class CrearSolicitudDocumentoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  tipo_id: number;

  @IsOptional()
  @Transform(normalizarMayusculas)
  @IsString()
  @MaxLength(500)
  descripcion?: string;
}
