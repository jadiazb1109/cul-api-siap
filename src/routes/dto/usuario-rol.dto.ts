import { Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsBoolean, IsEmail, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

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

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  clave: string;

  @IsOptional()
  @MaxLength(40)
  @IsString()
  tema_dx?: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class UsuarioActualizarDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  usuario?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  nombre?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  correo?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  clave?: string;

  @IsOptional()
  @MaxLength(40)
  @IsString()
  tema_dx?: string;

  @IsOptional()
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
