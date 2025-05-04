import { IsString, IsOptional } from 'class-validator';

export class CreateSocialMediaDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  logo: string;
}
