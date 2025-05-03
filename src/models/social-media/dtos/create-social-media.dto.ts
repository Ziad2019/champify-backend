import { IsString, IsNumber, IsOptional, IsUrl } from 'class-validator';

export class CreateSocialMediaDto {
  @IsString()
  platform: string;
  
  @IsString()
  logo: string;
}
