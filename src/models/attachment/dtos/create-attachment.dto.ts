import { IsNotEmpty, IsString } from 'class-validator';

export class CreateAttachmentDto {
  @IsNotEmpty()
  athlete: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  file: string;
}
