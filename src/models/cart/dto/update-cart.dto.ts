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

export class StockDto {
  @IsOptional()
  @IsMongoId()
  _id?: string;

  @IsDefined()
  @IsMongoId()
  athlete: string;

  @IsDefined()
  @IsInt()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsMongoId()
  belongTo?: string;
}

export class SignatureItemDto {
  @IsOptional()
  @IsMongoId()
  _id?: string;
  
  @IsDefined()
  @IsMongoId()
  item: string;

  @IsDefined()
  @IsInt()
  @Min(0)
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
