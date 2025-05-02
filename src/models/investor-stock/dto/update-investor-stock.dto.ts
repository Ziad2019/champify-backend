import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateInvestorStocksDto {
  @IsNotEmpty()
  @IsNumber()
  cardsQuantity: number;
}
