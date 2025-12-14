import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsExisting } from 'src/shared/validators/is-existing.validator';

export class CompleteProfileDto {
  @ApiProperty({
    example: ['Football', 'Basketball'],
    description: 'User favorite sports',
  })
  @IsArray({
    message: i18nValidationMessage('auth.validation.favorite_sports.invalid'),
  })
  @IsString({
    each: true,
    message: i18nValidationMessage('auth.validation.favorite_sports.invalid'),
  })
  @IsExisting('Sport', { message: i18nValidationMessage('validation.sports.notFound') })
  favorite_sports: string[];

  @ApiProperty({
    example: ['Egypt', 'Saudi Arabia'],
    description: 'User favorite countries',
  })
  @IsArray({
    message: i18nValidationMessage('auth.validation.favorite_countries.invalid'),
  })
  @IsString({
    each: true,
    message: i18nValidationMessage('auth.validation.favorite_countries.invalid'),
  })
  @IsExisting('Country', { message: i18nValidationMessage('validation.countries.notFound') })
  favorite_countries: string[];

  @ApiProperty({
    example: true,
    description: 'Has user invested before?',
  })
  @IsBoolean({
    message: i18nValidationMessage('auth.validation.invested_before.invalid'),
  })
  invested_before: boolean;

  @ApiProperty({
    example: 'Real estate',
    required: false,
    description: 'What user has invested in before',
  })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('auth.validation.invested_in.invalid'),
  })
  invested_in?: string;
}
