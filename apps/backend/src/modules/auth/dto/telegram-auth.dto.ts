import { IsOptional, IsString, MaxLength } from 'class-validator';

export class TelegramAuthDto {
  @IsOptional()
  @IsString()
  initData?: string;

  @IsString()
  telegramId!: string;

  @IsString()
  @MaxLength(100)
  firstName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  username?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
