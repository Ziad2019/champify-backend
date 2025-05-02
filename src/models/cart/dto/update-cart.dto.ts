import { PartialType } from '@nestjs/mapped-types';
import { CreateCartDto } from './create-cart.dto';
import { IsEnum, IsOptional } from 'class-validator';

export enum CartStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export class UpdateCartDto extends PartialType(CreateCartDto) {
  @IsOptional()
  @IsEnum(CartStatus)
  status: string;
}
