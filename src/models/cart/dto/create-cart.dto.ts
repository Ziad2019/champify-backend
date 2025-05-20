import { IsMongoId, IsNumber, IsString, IsOptional, IsEnum, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class StockItemDto {
  @IsMongoId()
  athlete: string;

  @IsNumber()
  quantity: number;

  @IsString()
  @IsOptional()
  belongTo?: string;
}

export class CreateCartDto {
  @IsMongoId()
  investor: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockItemDto)
  @IsOptional()
  stocks?: StockItemDto[];

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  signatureItems?: string[];
  
  @IsNumber()
  @IsOptional()
  totalPrice?: number;
}