import { IsString, IsOptional } from 'class-validator';

export class CreateSocialMediaDto {
  @IsString()
  name_en: string;

  @IsString()
  name_ar: string;

  @IsOptional()
  @IsString()
  logo: string;
}
