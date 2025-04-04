import { IsNotEmpty } from 'class-validator';

export class CreateAthleteDto {
  @IsNotEmpty()
  user: string;
}
