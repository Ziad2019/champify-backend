import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateItemDto {
  @IsNotEmpty()
  athlete: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsString()
  bio?: string;
}
