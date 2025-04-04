import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateCampaignDto {
  @IsNotEmpty()
  athlete: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  fund?: number;

  @IsNotEmpty()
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

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  cardPriceUsd: number;
}
