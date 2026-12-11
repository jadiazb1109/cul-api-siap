import { IsString, Length, Matches } from 'class-validator';

export class NuevaClaveDto {
  @IsString({ message: 'La contraseña nueva debe ser texto.' })
  @Length(8, 72, { message: 'La contraseña nueva debe tener entre 8 y 72 caracteres.' })
  @Matches(/\p{Lu}/u, { message: 'La contraseña nueva debe incluir una mayúscula.' })
  @Matches(/\p{Ll}/u, { message: 'La contraseña nueva debe incluir una minúscula.' })
  @Matches(/\p{N}/u, { message: 'La contraseña nueva debe incluir un número.' })
  clave_nueva: string;
}

export class CambiarClaveDto extends NuevaClaveDto {
  @IsString()
  @Length(1, 255)
  clave_actual: string;
}
