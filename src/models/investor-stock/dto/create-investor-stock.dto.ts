import { IsMongoId } from 'class-validator';

export class CreateInvestorStockDto {
  @IsMongoId()
  cart: string;
}
