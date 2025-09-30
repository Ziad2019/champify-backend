import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CartStockDto } from './cart-stock.dto';

export class UpdateCartDto {
  @ValidateNested({ each: true })
  @Type(() => CartStockDto)
  stocks: CartStockDto[];
}
