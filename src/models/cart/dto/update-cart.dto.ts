import { IsOptional } from "class-validator";

export class UpdateCartDto {
  @IsOptional()
  stockUpdates?: Array<{
    stockId: string;
    newQuantity: number;
  }>;

  @IsOptional()
  newStocks?: Array<{
    athlete: string;
    quantity: number;
    belongTo?: string; // Added to match create behavior
  }>;

  @IsOptional()
  signatureItemUpdates?: {
    add?: string[];
    remove?: string[];
  };
}