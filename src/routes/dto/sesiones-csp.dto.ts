import { Transform, Type } from 'class-transformer';
import { IsDateString, IsEmail, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { normalizarMayusculas as mayusculas } from '../../common/normalizar-mayusculas';

const texto = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class CspIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  id: number;
}

export class CspSesionIdDto extends CspIdDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647)
  sesionId: number;
}

export class GuardarCspDto {
  @IsInt() @Min(1) @Max(2147483647) periodo_id: number;
  @IsInt() @Min(1) @Max(2147483647) estado_id: number;
  @IsInt() @Min(1) @Max(2147483647) profesional_id: number;
  @IsInt() @Min(1) @Max(2147483647) tipo_identificacion_id: number;
  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(40) numero_identificacion: string;
  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(500) nombre_completo: string;
  @Transform(mayusculas) @IsEmail() correo: string;
  @Transform(mayusculas) @IsString() @MinLength(1) telefono: string;
  @Transform(mayusculas) @IsString() @MinLength(1) direccion: string;
  @IsDateString({ strict: true }) @Matches(/^\d{4}-\d{2}-\d{2}$/) fecha_nacimiento: string;
  @IsInt() @Min(1) @Max(2147483647) programa_id: number;
  @Transform(mayusculas) @IsString() @MinLength(1) semestre: string;
  @IsInt() @Min(1) @Max(2147483647) estado_civil_id: number;
  @IsInt() @Min(1) @Max(2147483647) motivo_id: number;
  @Transform(mayusculas) @IsString() @MinLength(1) motivo_descripcion: string;
  @IsInt() @Min(1) @Max(2147483647) acudiente_tipo_identificacion_id: number;
  @Transform(mayusculas) @IsString() @MinLength(1) @MaxLength(40) acudiente_numero_identificacion: string;
  @Transform(mayusculas) @IsString() @MinLength(1) acudiente_nombre_completo: string;
  @Transform(mayusculas) @IsString() @MinLength(1) acudiente_telefono: string;
  @Transform(mayusculas) @IsEmail() acudiente_correo: string;
  @Transform(mayusculas) @IsString() @MinLength(1) acudiente_direccion: string;
  @IsInt() @Min(1) @Max(2147483647) acudiente_parentesco_id: number;
}

export class CrearCspDto extends GuardarCspDto {
  @IsInt() @Min(1) @Max(2147483647) expediente_id: number;
}

export class GuardarSesionCspDto {
  @IsInt() @Min(1) @Max(2147483647) periodo_id: number;
  @Transform(mayusculas) @IsString() @MinLength(1) asistencia: string;
  @Transform(mayusculas) @IsString() @MinLength(1) temas: string;
  @Transform(texto) @IsString() @MinLength(1) observaciones: string;
}
