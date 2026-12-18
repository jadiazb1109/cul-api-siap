import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';

export class MotivoSolicitudDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString() @MinLength(1) @MaxLength(255)
  descripcion: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class MotivoSolicitudIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class MotivoSolicitudRespuestaDto {
  id: number;
  descripcion: string;
  activo: boolean;
}
