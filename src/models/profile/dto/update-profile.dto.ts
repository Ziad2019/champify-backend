import {
    IsString,
    IsEmail,
    MinLength,
    MaxLength,
    IsOptional
} from 'class-validator';

export class UpdateProfileDto {
    @IsString()
    @IsOptional()
    @MinLength(3)
    @MaxLength(30)
    fullname?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    @MinLength(5)
    @MaxLength(100)
    bio?: string;
}
