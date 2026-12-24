import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsObject, IsString, Max, MaxLength, Min, MinLength, ValidateIf, ValidateNested } from 'class-validator';
import { DatosCitaDto } from './solicitud-cita.dto';
import { normalizarMayusculas } from '../../common/normalizar-mayusculas';

export class SolicitudGestionIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  solicitudId: number;
}

export class SolicitudGestionDetalleIdDto extends SolicitudGestionIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  gestionId: number;
}

export class CrearSolicitudGestionDto {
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

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  agendo_cita?: boolean;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsObject() @ValidateNested() @Type(() => DatosCitaDto)
  cita?: DatosCitaDto;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @MinLength(1)
  gestion: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}
