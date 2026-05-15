import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const slotTypes = ['ps4', 'ps5', 'pc', 'vip'] as const;
const slotStatuses = ['available', 'reserved', 'active', 'maintenance', 'closed'] as const;

const pricingTypes = ['hourly', 'daily'] as const;

export class CreateSlotDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsIn(slotTypes)
  type!: (typeof slotTypes)[number];

  @IsOptional()
  @IsIn(pricingTypes)
  pricingType?: (typeof pricingTypes)[number];

  @IsNumber()
  @Min(0)
  pricePerHour!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pricePerPersonPerHour?: number;

  @IsInt()
  @Min(1)
  maxPlayers!: number;

  @IsInt()
  @Min(0)
  joystickCount!: number;

  @IsOptional()
  @IsIn(slotStatuses)
  status?: (typeof slotStatuses)[number];

  @IsOptional()
  @IsString()
  description?: string;
}
