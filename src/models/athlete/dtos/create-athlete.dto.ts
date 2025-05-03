import {
  IsString,
  IsNumber,
  IsOptional,
  IsDate,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import { CreateItemDto } from 'src/models/item/dtos/create-item.dto';
import { CreateSocialMediaDto } from 'src/models/social-media/dtos/create-social-media.dto';
import { CreateAthleteCardDto } from 'src/models/athlete-card/dto/create-athlete-card.dto';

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

class SocialMediaDto extends PartialType(CreateSocialMediaDto) {}

class ItemDto extends PartialType(CreateItemDto) {}

class CardInfoDto extends PartialType(CreateAthleteCardDto) {}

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

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CardInfoDto)
  cardInfo: CardInfoDto;
}
