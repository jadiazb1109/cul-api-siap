import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { CategoriaPoblacion } from '../../domain/poblacion';

export class PoblacionDto {
  @IsIn(['PROGRAMA', 'DEPARTAMENTO'])
  categoria: CategoriaPoblacion;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  descripcion: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class PoblacionIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id: number;
}

export class PoblacionCategoriaDto {
  @IsIn(['PROGRAMA', 'DEPARTAMENTO'])
  categoria: CategoriaPoblacion;
}

export class PoblacionRespuestaDto {
  id: number;
  categoria: CategoriaPoblacion;
  descripcion: string;
  activo: boolean;
}
