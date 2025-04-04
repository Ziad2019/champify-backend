import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { UserType } from 'src/shared/interfaces/User.interface';

export class RegisterUserDto {
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  name: string;

  @IsEmail({}, { message: 'Invalid email address' })
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(UserType, { message: 'type must be either INVESTOR or ATHLETE' })
  type: UserType;
}
