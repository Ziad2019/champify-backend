import {
  IsString,
  IsArray,
  IsOptional,
  IsMongoId,
} from 'class-validator';

export class CreateInvestorDto {
  @IsMongoId()
  _id: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  favSports: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  favAthletesCountries: string[];

  @IsOptional()
  @IsString()
  bio: string;
}
