// is-unique.validator.ts

import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema'; // Adjust the import path accordingly
import { CreateUserDto } from '../dto/create-user.dto';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsUniqueConstraint implements ValidatorConstraintInterface {
  constructor(
    @InjectModel(User.name) private userModel: Model<CreateUserDto>
  ) {}

  async validate(value: any, args: ValidationArguments) {
    const [property] = args.constraints;
    const user = await this.userModel.findOne({ [property]: value });
    return !user;
  }

  defaultMessage(args: ValidationArguments) {
    const [property] = args.constraints;
    return `${property} must be unique. ${args.value} already exists.`;
  }
}

export function IsUnique(
  property: string,
  validationOptions?: ValidationOptions
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'IsUnique',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsUniqueConstraint,
    });
  };
}
