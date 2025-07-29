import { IsMongoId, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { CartStockDto } from './cart-stock.dto';

export class CreateCartDto {
  @IsMongoId()
  investor: string;

  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => CartStockDto)
  stocks: CartStockDto[];
}
