import { IsMongoId, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateCartDto {
  @IsMongoId()
  athlete: string;

  @IsMongoId()
  investor: string;

  @IsNumber()
  @Min(1)
  cardsQuantity: number;

  @IsOptional()
  @IsMongoId()
  stockBelongTo: string;
}
