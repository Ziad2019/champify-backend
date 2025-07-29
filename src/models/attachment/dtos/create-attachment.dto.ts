import { IsMongoId, IsOptional, IsString } from 'class-validator';

export class CreateAttachmentDto {
  @IsMongoId()
  user: string;

  @IsOptional()
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  name: string;
}
