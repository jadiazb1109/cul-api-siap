import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEmail, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { normalizarMayusculas } from '../../common/normalizar-mayusculas';

const opcional = (_object: object, value: unknown) => value !== undefined && value !== null;
const normalizarTexto = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  return value.trim() || null;
};
const normalizarCampo = (parametro: { value: unknown }) => normalizarTexto({ value: normalizarMayusculas(parametro) });

export class ExpedienteIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class GuardarExpedienteDto {
  @IsInt() @Min(1) @Max(2147483647)
  periodo_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  estado_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  profesional_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id: number;

  @Transform(normalizarCampo) @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion: string;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(180)
  lugar_expedicion_identificacion?: string | null;

  @Transform(normalizarCampo) @IsString() @MinLength(1) @MaxLength(180)
  nombre_completo: string;

  @Transform(normalizarTexto) @ValidateIf(opcional) @IsDateString({ strict: true }) @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_nacimiento?: string | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  estado_civil_id?: number | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  genero_id?: number | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  programa_id?: number | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(40)
  semestre?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsEmail() @MaxLength(160)
  correo?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(30)
  telefono?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(250)
  direccion?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(500)
  acudiente_nombre_completo?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(500)
  acudiente_telefono?: string | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  acudiente_tipo_identificacion_id?: number | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(40)
  acudiente_numero_identificacion?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsEmail() @MaxLength(500)
  acudiente_correo?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(500)
  acudiente_direccion?: string | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  acudiente_parentesco_id?: number | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_conquien_vive?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(10)
  info_cuantos_hijos?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_familia_cambios_factor?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_familia_dinamica?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_seguridad_medica?: string | null;

  @ValidateIf(opcional) @IsBoolean()
  info_sisben?: boolean | null;

  @ValidateIf(opcional) @IsInt() @Min(1) @Max(2147483647)
  info_eps?: number | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_diagnostico?: string | null;

  @Transform(normalizarCampo) @ValidateIf(opcional) @IsString() @MaxLength(255)
  info_tratamiento?: string | null;
}
