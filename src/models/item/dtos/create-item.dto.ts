import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateItemDto {
  @IsNotEmpty()
  @ApiProperty({ example: '66f0e5c2c3a2f9b1d4a12345' })
  athlete: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Signed Jersey' })
  name: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 100, required: false })
  availableQuantity: number;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({ example: 250 })
  price: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: '/api/uploads/items/123-photo.png', required: false })
  photo?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Limited edition jersey', required: false })
  bio?: string;
}
