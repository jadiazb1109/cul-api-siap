import { IsEmail, IsString, Matches, MaxLength } from 'class-validator';
import { NuevaClaveDto } from './cambiar-clave.dto';

export class SolicitarRecuperacionDto {
  @IsEmail({}, { message: 'Ingrese un correo electrónico válido.' })
  @MaxLength(150, { message: 'El correo electrónico no puede superar los 150 caracteres.' })
  correo: string;
}

export class ConfirmarRecuperacionDto extends NuevaClaveDto {
  @IsEmail({}, { message: 'Ingrese un correo electrónico válido.' })
  @MaxLength(150, { message: 'El correo electrónico no puede superar los 150 caracteres.' })
  correo: string;

  @IsString({ message: 'El código de seguridad debe ser texto.' })
  @Matches(/^[0-9]{6}$/, { message: 'El código de seguridad debe tener 6 dígitos.' })
  codigo_seguridad: string;
}
