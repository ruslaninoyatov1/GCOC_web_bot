import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateAnnouncementDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  buttonText?: string;

  @IsOptional()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  buttonUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10_000_000)
  imageBase64?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  imageFileName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  imageMimeType?: string;
}
