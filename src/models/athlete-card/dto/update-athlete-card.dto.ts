import { PartialType } from '@nestjs/mapped-types';
import { CreateAthleteCardDto } from './create-athlete-card.dto';
import { IsNumber, IsOptional } from 'class-validator';

export class UpdateAthleteCardDto extends PartialType(CreateAthleteCardDto) {
  @IsOptional()
  @IsNumber()
  soldQuantity: number;
}
