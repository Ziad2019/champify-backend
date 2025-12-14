import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class RequestPasswordResetDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email to send password reset OTP',
  })
  @IsEmail({}, { message: i18nValidationMessage('auth.validation.request_password_reset.email.invalid') })
  email: string;
}