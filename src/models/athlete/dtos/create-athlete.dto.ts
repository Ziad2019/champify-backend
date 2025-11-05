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
// import { CreateSignatureItemsDto } from 'src/models/signature-items/dtos/create-signature-items.dto';
import { CreateStockDto } from 'src/models/stock/dto/create-stock.dto';

class GeneralInfoDto {
  @IsOptional()
  @IsString()
  club_name_en?: string;

  @IsOptional()
  @IsString()
  club_name_ar?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  // age derived from dateOfBirth; not accepted from user
  age?: number;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  weight?: number;
}

class TitleHistoryDto {
  @IsMongoId()
  @IsOptional()
  title_id?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  count?: number;
}

class SportAndAchievementsDto {
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  national_ranking?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  prize_money?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  number_of_titles?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  wins?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  loses?: number;
}

// rankings removed

// class SponsorDto {
//   @IsOptional()
//   @IsString()
//   name?: string;

//   @IsOptional()
//   @IsString()
//   logo?: string;
// }

class BankDto {
  @IsString()
  iban: string;

  @IsNumber()
  accountNumber: number;
}

class SocialMediaFollowerDto {
  @IsMongoId()
  social_media_id: string;

  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  count: number;
}

// class SignatureItemsDto extends PartialType(CreateSignatureItemsDto) {}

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
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  bio_en?: string;

  @IsOptional()
  @IsString()
  bio_ar?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  price?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  marketing_rights?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  return_revenue?: number;

  @IsOptional()
  @IsMongoId()
  country?: string;

  @IsOptional()
  @IsMongoId()
  rank?: string; // still named rank in API, represents League

  @IsOptional()
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : value))
  dateOfBirth: Date;

  @IsOptional()
  @IsEnum(['male', 'female'])
  gender: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => GeneralInfoDto)
  general_info?: GeneralInfoDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SportAndAchievementsDto)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  sports_and_achievements?: SportAndAchievementsDto;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  sponsors?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SocialMediaFollowerDto)
  social_media_followers?: SocialMediaFollowerDto[];

  // articles removed

  // charitable removed

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BankDto)
  bankingInfo?: BankDto;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  signature_items?: string[];

  // campaign removed

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => StockInfoDto)
  stockInfo: StockInfoDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TitleHistoryDto)
  titles_history: TitleHistoryDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LiveCampaignDto)
  live_campaign?: LiveCampaignDto[];
}

class LiveCampaignDto {
  @IsOptional()
  @IsString()
  video?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  fund_goal?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  investors_count?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  cards_count?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) =>
    Array.isArray(value) ? Number(value[0]) : Number(value),
  )
  campaign_goal?: number;
}
