import {
  IsString,
  IsNumber,
  IsOptional,
  IsDate,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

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
  platform?: string;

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

class CampaignDto {
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  fund?: number;

  @IsOptional()
  @IsString()
  goal: string;

  @IsOptional()
  @IsString()
  brief?: string;

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsString()
  video?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  totalCards?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  cardPriceUsd: number;
}

class ItemDto {
  @IsString()
  name: string;

  @IsNumber()
  @Transform(({ value }) => Number(value))
  price: number;

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsString()
  bio?: string;
}

class BankDto {
  @IsString()
  iban: string;

  @IsNumber()
  accountNumber: string;
}

export class CreateAthleteDto {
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
  @ValidateNested({ each: true })
  @Type(() => BankDto)
  bankingInfo?: BankDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  signatureItems?: ItemDto[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CampaignDto)
  campaign?: CampaignDto;
}
