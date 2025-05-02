import { IsString, IsEmail, IsArray, IsOptional } from 'class-validator';

export class CreateInvestorDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  favSports: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  favAthletesCountries: string[];
}
