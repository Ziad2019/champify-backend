import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateCountryDto {
  @IsNotEmpty()
  @IsString()
  name_en: string;

  @IsNotEmpty()
  @IsString()
  name_ar: string;

  @IsOptional()
  @IsString()
  flag: string;
}
