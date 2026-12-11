import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class AuditoriaIdDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id: number;
}
