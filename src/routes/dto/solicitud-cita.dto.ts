import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { normalizarMayusculas } from '../../common/normalizar-mayusculas';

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

export class GestionarCitaDto extends DatosCitaDto {
  @IsBoolean()
  reprogramar: boolean;

  @IsInt() @Min(1) @Max(2147483647)
  tipo_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  tipo_contacto_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  resultado_id: number;

  @ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
  @Transform(normalizarMayusculas)
  @IsString() @MaxLength(100)
  medio?: string | null;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @MinLength(1)
  gestion: string;
}

export class HorarioCitaDto {
  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_inicio: string;

  @IsDateString({ strict: true }) @Matches(fechaLocal)
  fecha_fin: string;
}

export class DisponibilidadCitaDto extends HorarioCitaDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  profesional_id: number;
}

export class FiltrosAgendaDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  periodo_id: number;

  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  profesional_id: number;
}

export class CitaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}
