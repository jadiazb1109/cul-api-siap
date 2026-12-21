import { Transform, Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsBoolean, IsEmail, IsInt, IsString, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';

export class AsignarRolesDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Type(() => Number)
  rol_ids: number[];
}

export class UsuarioIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id: number;
}

export class UsuarioDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  usuario: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  nombre: string;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsEmail()
  @MaxLength(150)
  correo: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;

  @ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  cargo_id?: number | null;
}

export class UsuarioActualizarDto {
  @ValidateIf((_object, value: unknown) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  usuario?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  nombre?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.toUpperCase() : value)
  @IsEmail()
  @MaxLength(150)
  correo?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;

  @ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  cargo_id?: number | null;
}

export class UsuarioRespuestaDto {
  id: number;
  usuario: string;
  nombre: string;
  correo: string;
  tema_dx: string | null;
  activo: boolean;
  cargo_id: number | null;
  cargo: string | null;
  cargo_activo: boolean | null;
}

export class UsuarioCreadoDto extends UsuarioRespuestaDto {
  correo_enviado: boolean;
}
