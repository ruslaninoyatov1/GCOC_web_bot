import {
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class BookingSnackItemDto {
  @IsString()
  snackId!: string;

  @IsOptional()
  @IsString()
  variantId?: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CreateBookingDto {
  @IsString()
  clubId!: string;

  @IsString()
  slotId!: string;

  @IsDateString()
  startTime!: string;

  @IsInt()
  @Min(30)
  durationMinutes!: number;

  @IsInt()
  @Min(1)
  joystickCount!: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingSnackItemDto)
  snacks?: BookingSnackItemDto[];
}
