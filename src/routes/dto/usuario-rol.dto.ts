import { Type } from 'class-transformer';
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
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  usuario: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  nombre: string;

  @IsEmail()
  @MaxLength(150)
  correo: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class UsuarioActualizarDto {
  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  usuario?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  nombre?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsEmail()
  @MaxLength(150)
  correo?: string;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class UsuarioRespuestaDto {
  id: number;
  usuario: string;
  nombre: string;
  correo: string;
  tema_dx: string | null;
  activo: boolean;
}

export class UsuarioCreadoDto extends UsuarioRespuestaDto {
  correo_enviado: boolean;
}
