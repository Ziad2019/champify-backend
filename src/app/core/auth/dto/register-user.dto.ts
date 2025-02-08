import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { IsUnique } from 'src/app/entities/user/custom validators/is-unique.validator';
import { UserType } from 'src/shared/interfaces/User.interface';

export class RegisterUserDto {
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  userName: string;

  @IsEmail({}, { message: 'Invalid email address' })
  @IsUnique('email', { message: 'Email already exists' })
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(UserType, { message: 'type must be either INVESTOR or ATHLETE' })
  type: UserType;
}
