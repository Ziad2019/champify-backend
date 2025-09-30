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
  IsMongoId,
  IsArray,
} from 'class-validator';
import { IProfile } from 'src/models/profile/interfaces/profile.interface';
import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '../interfaces/user.interface';

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @ApiProperty({ example: 'John Doe' })
  name: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @IsInt()
  @IsOptional()
  @ApiProperty({ example: 1234, required: false })
  otp?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({ example: true, required: false })
  otpVerified?: boolean;

  @IsOptional()
  @ApiProperty({ example: 'StrongPass123', required: false })
  password?: string;

  @IsNotEmpty()
  @IsEnum(UserType, { message: 'type must be either investor or admin' })
  @ApiProperty({ enum: UserType, example: 'investor' })
  type?: UserType;

  @IsOptional()
  @ApiProperty({ example: false, required: false })
  profileCompleted?: boolean;

  @IsOptional()
  @ApiProperty({ required: false })
  profile?: IProfile;

  @IsOptional()
  @ApiProperty({ example: true, required: false })
  isActive?: boolean;

  @IsOptional()
  @ApiProperty({ example: 5678, required: false })
  resetPasswordOtp?: number;

  @IsOptional()
  @ApiProperty({ example: '2025-12-31T23:59:59.000Z', required: false })
  resetPasswordOtpExpires?: Date;

  @IsOptional()
  @ApiProperty({ example: 'google-oauth-id', required: false })
  googleId?: string; // This is populated if the user signs in via Google

  @IsOptional()
  @ApiProperty({ example: 'apple-id', required: false })
  appleId?: string; // Will store Apple ID if signed up via Apple OAuth

  @IsOptional()
  @ApiProperty({ example: '2025-12-31T23:59:59.000Z', required: false })
  otpExpiresAt?: Date;

  @IsOptional()
  @ApiProperty({ example: '/api/uploads/users/avatar.png', required: false })
  picture: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  @ApiProperty({ example: ['66f0e5c2c3a2f9b1d4a12345'], required: false })
  sports?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  @ApiProperty({ example: ['66f0e5c2c3a2f9b1d4a67890'], required: false })
  countries?: string[];
}
