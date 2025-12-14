import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsNumber } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class VerifyOtpDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email for verification' })
  @IsEmail({}, { message: i18nValidationMessage('auth.validation.email.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.email.required') })
  email: string;

  @ApiProperty({ example: 1234, description: 'One-time password (OTP)' })
  @IsNumber({}, { message: i18nValidationMessage('auth.validation.otp.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.otp.required') })
  otp: number;
}
