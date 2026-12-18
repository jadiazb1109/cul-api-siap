import { Transform, Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsBoolean, IsEmail, IsInt, IsString, Max, MaxLength, Min } from 'class-validator';

export class NotificacionIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id: number;
}

export class AsignarCorreosNotificacionDto {
  @Transform(({ value }: { value: unknown }) => Array.isArray(value)
    ? value.map(item => typeof item === 'string' ? item.trim().toUpperCase() : item)
    : value)
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsEmail({}, { each: true })
  @MaxLength(150, { each: true })
  correos: string[];
}

export class ModificarNotificacionDto {
  @IsString()
  plantilla: string;

  @IsBoolean()
  activo: boolean;
}
