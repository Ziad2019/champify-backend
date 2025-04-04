import {
  IsString,
  IsNumber,
  IsOptional,
  IsDate,
  IsArray,
  ValidateNested,
  IsMongoId,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Schema as MongooseSchema } from 'mongoose';

class GeneralInfoDto {
  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsString()
  resident?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsNumber()
  experience?: number;

  @IsOptional()
  @IsString()
  photo?: string;
}

class SportAndAchievementsDto {
  @IsOptional()
  @IsNumber()
  atpItfRanking?: number;

  @IsOptional()
  @IsNumber()
  nationalRanking?: number;

  @IsOptional()
  @IsNumber()
  prizeMoney?: number;

  @IsOptional()
  @IsNumber()
  numberOfTitles?: number;

  @IsOptional()
  @IsNumber()
  wins?: number;

  @IsOptional()
  @IsNumber()
  losses?: number;

  @IsOptional()
  @IsString()
  club?: string;
}

class SponsorDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  link?: string;
}

class SocialMediaDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  link?: string;

  @IsOptional()
  @IsNumber()
  followers?: number;
}

class CharitableDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  link?: string;
}

export class UpdateAthleteDto {
  @IsOptional()
  @IsMongoId()
  user?: MongooseSchema.Types.ObjectId;

  @IsOptional()
  @IsString()
  sport?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  category: string;

  @IsOptional()
  @IsString()
  rank?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  age: Date;

  @IsOptional()
  @ValidateNested()
  @Type(() => GeneralInfoDto)
  generalInfo?: GeneralInfoDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SportAndAchievementsDto)
  sportAndAchievements?: SportAndAchievementsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorDto)
  sponsors?: SponsorDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SocialMediaDto)
  socialMedia?: SocialMediaDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  articles?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CharitableDto)
  charitable?: CharitableDto;

  @IsOptional()
  @IsMongoId()
  bankingInfo?: MongooseSchema.Types.ObjectId;

  @IsOptional()
  @IsMongoId()
  signatureItems?: MongooseSchema.Types.ObjectId;
}
