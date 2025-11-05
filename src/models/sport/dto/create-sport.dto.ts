import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsMongoId,
  IsArray,
} from 'class-validator';

export class CreateSportDto {
  @IsNotEmpty()
  @IsString()
  name_en: string;

  @IsNotEmpty()
  @IsString()
  name_ar: string;

  @IsOptional()
  @IsString()
  logo: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  ranks?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  titles?: string[];
}
