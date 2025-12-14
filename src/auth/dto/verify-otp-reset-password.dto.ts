import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class VerifyOtpResetPasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The user email to verify before resetting password',
  })
  @IsEmail({}, { message: i18nValidationMessage('auth.validation.verify_otp_reset_password.email.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('auth.validation.email.required') })
  email: string;

  @ApiProperty({ example: 1234, description: 'Reset OTP received in email' })
  @IsNotEmpty({
    message: i18nValidationMessage('auth.validation.verify_otp_reset_password.otp.required'),
  })
  otp: number;
}