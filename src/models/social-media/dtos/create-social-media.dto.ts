import { IsString, IsNumber, IsOptional, IsUrl } from 'class-validator';

export class CreateSocialMediaDto {
  @IsString()
  platform: string;

  @IsUrl()
  link: string;

  @IsNumber()
  @IsOptional()
  followers?: number;

  @IsString()
  athlete: string;
}
