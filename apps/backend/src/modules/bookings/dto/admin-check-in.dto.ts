import { IsString } from 'class-validator';

export class AdminCheckInDto {
  @IsString()
  qrToken!: string;
}
