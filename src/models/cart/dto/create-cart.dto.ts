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

class SignatureItemDto {
  @IsMongoId()
  item: string;

  @IsNumber()
  quantity: number;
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
  @ValidateNested({ each: true })
  @Type(() => SignatureItemDto)
  @IsOptional()
  signatureItems?: SignatureItemDto[];

  @IsNumber()
  @IsOptional()
  totalPrice?: number;
}