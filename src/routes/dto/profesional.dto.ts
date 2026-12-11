import { Type } from 'class-transformer';
import { IsBoolean, IsInt, Max, Min, ValidateIf } from 'class-validator';

export class ProfesionalDto {
  @IsInt()
  @Min(1)
  @Max(2147483647)
  usuario_id: number;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  cargo_id: number;

  @ValidateIf((_object, value: unknown) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}

export class ProfesionalIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id: number;
}
