import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, Equals, IsArray, IsBoolean, IsDefined, IsEmail, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf, ValidateNested } from 'class-validator';
import { GuardarExpedienteDto } from './expediente.dto';

const limpiar = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
const mayusculas = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim().toUpperCase() : value;

class RespuestaPruebaDto {
  @IsInt() @Min(1) @Max(2147483647)
  pregunta_id: number;

  @IsString() @MinLength(1) @MaxLength(1000)
  valor: string;
}

export class CrearSolicitudAsesoriaDto {
  @IsInt() @Min(1) @Max(2147483647)
  tipo_solicitud_id: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_remision_id?: number | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(150)
  remitente_nombre?: string | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(150)
  remitente_cargo?: string | null;

  @Transform(mayusculas) @IsOptional() @IsEmail() @MaxLength(160)
  remitente_correo?: string | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  remitente_telefono?: string | null;

  @IsInt() @Min(1) @Max(2147483647)
  poblacion_id: number;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  programa_id?: number | null;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  departamento_id?: number | null;

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(180)
  nombre_completo: string;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id?: number | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion?: string | null;

  @Transform(mayusculas) @IsOptional() @IsEmail() @MaxLength(160)
  correo?: string | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  telefono?: string | null;

  @Transform(limpiar) @IsString() @MinLength(1)
  observaciones: string;

  @IsBoolean() @Equals(true)
  acepta_tratamiento_datos: boolean;

  @IsOptional() @IsBoolean()
  acepta_consentimiento?: boolean;

  @IsOptional() @IsArray() @ArrayMinSize(1) @ArrayMaxSize(1000)
  @ValidateNested({ each: true }) @Type(() => RespuestaPruebaDto)
  prueba_respuestas?: RespuestaPruebaDto[];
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

  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(180)
  nombre_completo: string;

  @IsOptional() @IsInt() @Min(1) @Max(2147483647)
  tipo_identificacion_id?: number | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion?: string | null;

  @Transform(mayusculas) @IsOptional() @IsEmail() @MaxLength(160)
  correo?: string | null;

  @Transform(mayusculas) @IsOptional() @IsString() @MinLength(1) @MaxLength(30)
  telefono?: string | null;
}

export class SolicitudAsesoriaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class ResultadoPruebaSolicitudDto extends SolicitudAsesoriaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  respuestaId: number;
}

export class OpcionTestSolicitudDto extends SolicitudAsesoriaIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  pruebaId: number;
}

export class GuardarTestSolicitudDto {
  @IsInt() @Min(1) @Max(2147483647)
  prueba_id: number;

  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(1000)
  @ValidateNested({ each: true }) @Type(() => RespuestaPruebaDto)
  respuestas: RespuestaPruebaDto[];
}

export class EnviarTestSolicitudDto {
  @IsInt() @Min(1) @Max(2147483647)
  prueba_id: number;

  @Transform(limpiar) @IsEmail() @MaxLength(160)
  correo: string;
}

export class TokenTestSolicitudDto {
  @IsString() @Matches(/^[0-9a-f]{64}$/)
  token: string;
}

export class ResponderTestInvitacionDto extends TokenTestSolicitudDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(1000)
  @ValidateNested({ each: true }) @Type(() => RespuestaPruebaDto)
  respuestas: RespuestaPruebaDto[];
}

export class PruebaSolicitudIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class BuscarExpedienteSolicitudDto {
  @Transform(limpiar) @IsString() @MinLength(1) @MaxLength(40)
  numero_identificacion: string;
}

class ExpedienteAnteriorDto {
  @ValidateIf((_object, value: unknown) => value !== null) @IsInt() @Min(1) @Max(2147483647)
  expediente_anterior_id: number | null;
}

export class AsignarExpedienteSolicitudDto extends ExpedienteAnteriorDto {
  @IsInt() @Min(1) @Max(2147483647)
  expediente_id: number;
}

export class CrearExpedienteSolicitudDto extends ExpedienteAnteriorDto {
  @IsDefined() @ValidateNested() @Type(() => GuardarExpedienteDto)
  expediente: GuardarExpedienteDto;
}
