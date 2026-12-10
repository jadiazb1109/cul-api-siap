import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsISO8601, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';

export class PeriodoDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  descripcion: string;

  @IsISO8601({ strict: true })
  fecha_inicio: string;

  @IsISO8601({ strict: true })
  fecha_fin: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  is_actual?: boolean;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class PeriodoIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id: number;
}

export class PeriodoRespuestaDto {
  id: number;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  is_actual: boolean;
  activo: boolean;
}
