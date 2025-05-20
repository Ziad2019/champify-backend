import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  IsMongoId,
  IsDate,
  IsEnum,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import { CreateItemDto } from 'src/models/item/dtos/create-item.dto';
import { CreateStockDto } from 'src/models/stock/dto/create-stock.dto';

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

class TitlesHistoryDto {
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => {
    if (Array.isArray(value)) return Number(value[0]);
    return Number(value);
  })
  count: number;

  @IsOptional()
  @IsString()
  logo: string;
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
  wins: number;

  @IsOptional()
  @IsNumber()
  losses: number;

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
  logo?: string;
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
}

class BankDto {
  @IsString()
  iban: string;

  @IsNumber()
  accountNumber: number;
}

class SocialMediaDto {
  @IsMongoId()
  media: string;

  @IsNumber()
  followers: number;
}

class ItemDto extends PartialType(CreateItemDto) {}

class StockInfoDto extends PartialType(CreateStockDto) {}

export class CreateAthleteDto {
  @IsOptional()
  @IsMongoId()
  sport?: string;

  @IsString()
  name_en?: string;

  @IsString()
  name_ar?: string;

  @IsOptional()
  @IsMongoId()
  country?: string;

  @IsOptional()
  @IsMongoId()
  category: string;

  @IsOptional()
  @IsMongoId()
  rank?: string;

  @IsOptional()
  @IsDate()
  dateOfBirth: Date;

  @IsOptional()
  @IsEnum(['male', 'female'])
  gender: string;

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

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => StockInfoDto)
  stockInfo: StockInfoDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TitlesHistoryDto)
  titlesHistory: TitlesHistoryDto[];
}
