import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateSponsorDto {
  @IsNotEmpty()
  @IsString()
  name_en: string;

  @IsNotEmpty()
  @IsString()
  name_ar: string;

  @IsOptional()
  @IsString()
  logo: string;
}
