import { IsEnum, IsMongoId, IsInt, Min, IsOptional } from 'class-validator';

export class CartStockDto {
  @IsEnum(['Athlete', 'SignatureItems'])
  refType: 'Athlete' | 'SignatureItems';

  @IsMongoId()
  refId: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsMongoId()
  @IsOptional()
  belongTo?: string;
}
