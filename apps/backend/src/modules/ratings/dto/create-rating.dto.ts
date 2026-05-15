import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRatingDto {
  @IsString()
  bookingId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  stars!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  cleanlinessRating!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  serviceRating!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  deviceRating!: number;
}
