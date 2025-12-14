import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdatePasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Registered user email address',
  })
  @IsEmail({}, { message: i18nValidationMessage('auth.validation.email.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.email.required') })
  email: string;

  @ApiProperty({
    example: 'StrongPass123',
    description: 'New password for the user account',
  })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.password.required') })
  @MinLength(6, { message: i18nValidationMessage('auth.validation.password.min') })
  password: string;
}