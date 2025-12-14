import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { UserType } from 'src/models/user/interfaces/user.interface';

export class RegisterUserDto {
  @ApiProperty({ example: 'John Doe', description: 'User full name' })
  @IsString({ message: i18nValidationMessage('auth.validation.name.required') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.name.required') })
  @MinLength(3, { message: i18nValidationMessage('auth.validation.name.min') })
  @MaxLength(30, { message: i18nValidationMessage('auth.validation.name.max') })
  name: string;

  @ApiProperty({ example: 'user@example.com', description: 'User email address' })
  @IsEmail({}, { message: i18nValidationMessage('auth.validation.email.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.email.required') })
  email: string;

  @ApiProperty({ enum: UserType, example: 'investor' })
  @IsEnum(UserType, {
    message: i18nValidationMessage('auth.validation.type.invalid'),
  })
  type: UserType;
}