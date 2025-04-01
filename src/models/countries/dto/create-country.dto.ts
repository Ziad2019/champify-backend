import { IsString, MaxLength, MinLength } from 'class-validator';
import { Types } from 'mongoose';

export class CreateCountryDto {
  _id?: Types.ObjectId;

  @IsString()
  @MinLength(3)
  @MaxLength(30)
  countryName?: string;
}
