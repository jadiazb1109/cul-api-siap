import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

const fechaLocal = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;

export class DatosCitaDto {
  @IsInt() @Min(1) @Max(2147483647)
  prioridad_id: number;

  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_inicio: string;

  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_fin: string;

  @IsInt() @Min(1) @Max(2147483647)
  profesional_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  id_estado: number;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @MinLength(1) @MaxLength(500)
  observaciones: string;
}

export class ActualizarCitaDto extends DatosCitaDto {
  @IsBoolean()
  reprogramada: boolean;
}

export class DisponibilidadCitaDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  profesional_id: number;

  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_inicio: string;

  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_fin: string;
}

export class CitaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}
