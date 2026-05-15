import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class ExtendSessionDto {
  @Type(() => Number)
  @IsInt()
  @Min(30)
  minutes!: number;
}
