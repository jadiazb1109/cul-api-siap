import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CrearSolicitudDocumentoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  tipo_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;
}
