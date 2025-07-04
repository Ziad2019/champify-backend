import {
  IsArray,
  IsInt,
  IsMongoId,
  IsOptional,
  Min,
  ValidateNested,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';

class StockDto {
  @IsDefined()
  @IsMongoId()
  athlete: string;

  @IsDefined()
  @IsInt()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsMongoId()
  belongTo?: string; 
}

class SignatureItemDto {
  @IsDefined()
  @IsMongoId()
  item: string;

  @IsDefined()
  @IsInt()
  @Min(1)
  quantity: number;
}

export class UpdateCartDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SignatureItemDto)
  signatureItems?: SignatureItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockDto)
  stocks?: StockDto[];
}
