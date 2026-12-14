import { Transform, Type } from 'class-transformer';
import { Equals, IsBoolean, IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';

const limpiar = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class CrearSolicitudAsesoriaDto {
  @IsInt() @Min(1) @Max(2147483647)
  tipo_solicitud_id: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_remision_id?: number | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(150)
  remitente_nombre?: string | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(150)
  remitente_cargo?: string | null;

  @Transform(limpiar) @IsOptional() @IsEmail() @MaxLength(160)
  remitente_correo?: string | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  remitente_telefono?: string | null;

  @IsInt() @Min(1) @Max(2147483647)
  poblacion_id: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  programa_id?: number | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  departamento_id?: number | null;

  @Transform(limpiar) @IsString() @MinLength(1) @MaxLength(180)
  nombre_completo: string;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id?: number | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion?: string | null;

  @Transform(limpiar) @IsOptional() @IsEmail() @MaxLength(160)
  correo?: string | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  telefono?: string | null;

  @Transform(limpiar) @IsString() @MinLength(1)
  observaciones: string;

  @IsBoolean() @Equals(true)
  acepta_tratamiento_datos: boolean;

  @IsOptional() @IsBoolean()
  acepta_consentimiento?: boolean;
}

export class ActualizarSolicitudAsesoriaDto {
  @IsInt() @Min(1) @Max(2147483647)
  periodo_id: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  prioridad_id?: number | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  motivo_id?: number | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(500)
  motivo_descripcion?: string | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  estado_id?: number | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  profesional_id?: number | null;

  @ValidateIf((_object, value: unknown) => value !== undefined) @IsInt() @Min(1) @Max(2147483647)
  poblacion_id?: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  programa_id?: number | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  departamento_id?: number | null;

  @Transform(limpiar) @IsString() @MinLength(1) @MaxLength(180)
  nombre_completo: string;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id?: number | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion?: string | null;

  @Transform(limpiar) @IsOptional() @IsEmail() @MaxLength(160)
  correo?: string | null;

  @Transform(limpiar) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  telefono?: string | null;
}

export class SolicitudAsesoriaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}
