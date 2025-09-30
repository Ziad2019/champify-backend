import { IsNotEmpty } from 'class-validator';

export class CreateSportRanksDto {
  @IsNotEmpty()
  name_en: any;

  @IsNotEmpty()
  name_ar: any;
}
