import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateAthleteCardDto {
  @IsOptional()
  @IsString()
  athlete: string;

  @IsOptional()
  @IsNumber()
  availableQuantity: number;

  @IsOptional()
  @IsNumber()
  priceUsd: number;
}
