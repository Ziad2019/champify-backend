import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateStockDto {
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
