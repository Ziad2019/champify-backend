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
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsExisting } from '../../../shared/validators/is-existing.validator';

export class CreateUserDto {
  
  @IsString({ message: i18nValidationMessage('validation.name.required') })
  @IsNotEmpty({ message: i18nValidationMessage('validation.name.required') })
  @MinLength(3, { message: i18nValidationMessage('validation.name.min') })
  @MaxLength(30, { message: i18nValidationMessage('validation.name.max') })
  @ApiProperty({ example: 'John Doe' })
  name: string;

  @IsEmail({}, { message: i18nValidationMessage('validation.email.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('validation.email.required') })
  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @IsInt({ message: i18nValidationMessage('validation.otp.invalid') })
  @IsOptional()
  @ApiProperty({ example: 1234, required: false })
  otp?: number;

  @IsBoolean({ message: i18nValidationMessage('validation.isActive.invalid') })
  @IsOptional()
  @ApiProperty({ example: true, required: false })
  otpVerified?: boolean;

  @IsOptional()
  @ApiProperty({ example: 'StrongPass123', required: false })
  password?: string;

  @IsEnum(UserType, { message: i18nValidationMessage('validation.type.invalid') })
  @IsNotEmpty({ message: i18nValidationMessage('validation.type.invalid') })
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
  googleId?: string;

  @IsOptional()
  @ApiProperty({ example: 'apple-id', required: false })
  appleId?: string;

  @IsOptional()
  @ApiProperty({ example: '2025-12-31T23:59:59.000Z', required: false })
  otpExpiresAt?: Date;

  @IsOptional()
  @ApiProperty({ example: '/api/uploads/users/avatar.png', required: false })
  picture: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  @IsExisting('Sport', { message: i18nValidationMessage('validation.sports.notFound') })
  @ApiProperty({ example: ['66f0e5c2c3a2f9b1d4a12345'], required: false })
  sports?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  @IsExisting('Country', { message: i18nValidationMessage('validation.countries.notFound') })
  @ApiProperty({ example: ['66f0e5c2c3a2f9b1d4a67890'], required: false })
  countries?: string[];

  @IsOptional()
  role?: 'admin' | 'supervisor';
}
