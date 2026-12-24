import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEmail, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { normalizarMayusculas as mayusculas } from '../../common/normalizar-mayusculas';

const texto = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class RemisionIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class RemisionDocumentoRemisionParamsDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  remisionId: number;
}

export class RemisionDocumentoParamsDto extends RemisionDocumentoRemisionParamsDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class BuscarExpedienteRemisionDto {
  @Transform(texto) @IsString() @MinLength(2) @MaxLength(180)
  q: string;
}

export class NotificarRemisionExternaDto {
  @Transform(mayusculas) @IsEmail() @MaxLength(255)
  correo: string;
}

export class EpsDto {
  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(255)
  eps: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(255)
  contacto: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(255)
  telefono: string;

  @Transform(mayusculas) @IsEmail() @MaxLength(255)
  correo: string;

  @ValidateIf((_object, value: unknown) => value !== undefined) @IsBoolean()
  activo?: boolean;
}

export class RemisionExternaDto {
  @IsInt() @Min(1) @Max(2147483647)
  periodo_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  eps_id: number;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(255)
  eps_contacto: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(255)
  eps_telefono: string;

  @Transform(mayusculas) @IsEmail() @MaxLength(255)
  eps_correo: string;

  @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id: number;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(180)
  lugar_expedicion_identificacion: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(500)
  nombre_completo: string;

  @Transform(mayusculas) @IsEmail() @MaxLength(160)
  correo: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(30)
  telefono: string;

  @IsDateString({ strict: true }) @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_nacimiento: string;

  @IsInt() @Min(1) @Max(2147483647)
  genero_id: number;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(500)
  acudiente_nombre_completo: string;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(500)
  acudiente_telefono: string;

  @IsInt() @Min(1) @Max(2147483647)
  acudiente_parentesco_id: number;

  @IsInt() @Min(1) @Max(2147483647)
  motivo_id: number;

  @Transform(mayusculas) @IsString() @MinLength(1)
  motivo_descripcion: string;
}

export class CrearRemisionExternaDto extends RemisionExternaDto {
  @IsInt() @Min(1) @Max(2147483647)
  expediente_id: number;
}
