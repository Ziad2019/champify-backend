import { IsArray, IsBoolean, IsEmail, IsOptional, IsString } from 'class-validator';

export class CompleteProfileDto {
  @IsArray()
  @IsString({ each: true })
  favorite_sports: string[];

  @IsArray()
  @IsString({ each: true })
  favorite_countries: string[];

  @IsBoolean()
  invested_before: boolean;

  @IsOptional()
  @IsString()
  invested_in?: string;
}
