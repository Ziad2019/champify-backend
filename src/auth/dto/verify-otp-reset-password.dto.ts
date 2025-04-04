import { IsEmail, IsNotEmpty } from 'class-validator';

export class VerifyOtpResetPasswordDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  email: string;

  @IsNotEmpty({ message: 'OTP is required.' })
  otp: number;
}
