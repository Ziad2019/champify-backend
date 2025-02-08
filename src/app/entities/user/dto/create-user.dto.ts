import {
  IsString,
  IsInt,
  IsEmail,
  MinLength,
  MaxLength,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { IsUnique } from '../custom validators/is-unique.validator';
import { IProfile } from 'src/shared/interfaces/User.interface';
import { UserType } from 'src/shared/interfaces/User.interface';

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  userName: string;

  @IsEmail()
  @IsNotEmpty()
  @IsUnique('email', { message: 'Email already exists' })
  email: string;

  @IsInt()
  @IsOptional()
  otp?: number;

  @IsBoolean()
  @IsOptional()
  otpVerified?: boolean;

  @IsOptional()
  password?: string;

  @IsNotEmpty()
  @IsEnum(UserType, { message: 'type must be either INVESTOR or ATHLETE' })
  type?: UserType;

  @IsOptional()
  profileCompleted?: boolean;

  @IsOptional()
  profile?: IProfile;

  @IsOptional()
  isActive?: boolean;

  @IsOptional()
  resetPasswordOtp?: number;

  @IsOptional()
  resetPasswordOtpExpires?: Date;

  @IsOptional()
  googleId?: string; // This is populated if the user signs in via Google

  @IsOptional()
  appleId?: string; // Will store Apple ID if signed up via Apple OAuth

  @IsOptional()
  otpExpiresAt?: Date;
}
