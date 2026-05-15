import { IsNotEmpty, IsString, IsNumber, IsOptional, IsEnum, IsISO8601 } from 'class-validator';

export class CreateTournamentDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsString()
  game!: string;

  @IsNotEmpty()
  @IsNumber()
  prizePool!: number;

  @IsNotEmpty()
  @IsNumber()
  entryFee!: number;

  @IsNotEmpty()
  @IsISO8601()
  startDate!: string;

  @IsOptional()
  @IsISO8601()
  endDate?: string;

  @IsNotEmpty()
  @IsNumber()
  maxParticipants!: number;
}

export class UpdateTournamentStatusDto {
  @IsEnum(['upcoming', 'active', 'completed', 'cancelled'])
  status!: 'upcoming' | 'active' | 'completed' | 'cancelled';
}
