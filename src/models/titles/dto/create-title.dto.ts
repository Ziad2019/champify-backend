import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateTitleDto {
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
