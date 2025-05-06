import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Exclude } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { IProfile } from 'src/shared/interfaces/User.interface';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  name: string;

  @Prop()
  email: string;

  @Exclude()
  @Prop({ select: false, default: null }) // Exclude password by default
  password?: string;

  @Prop()
  otp?: number;

  @Prop({ required: true, default: true })
  isActive?: boolean;

  @Exclude()
  @Prop({ select: false })
  @IsOptional()
  otpExpiresAt?: Date;

  @Prop({ default: false })
  otpVerified?: boolean;

  @Prop({ default: false })
  profileCompleted?: boolean;

  // Other fields...
  // @ValidateNested()
  // @Type(() => CreateProfileDto)
  @IsOptional()
  profile?: IProfile;

  @Prop({ default: null })
  resetPasswordOtp?: number;

  @Prop({ default: null })
  resetPasswordOtpExpires?: Date;

  @Prop()
  // @Type(() => UserType)
  type?: string;

  @Prop()
  googleId?: string;

  // appleId?: string;
  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Sport' }])
  sports?: MongooseSchema.Types.ObjectId[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Country' }])
  countries?: MongooseSchema.Types.ObjectId[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Athlete' }])
  cart: MongooseSchema.Types.ObjectId[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Athlete' }])
  ownedStocks: MongooseSchema.Types.ObjectId[];
}
export type UserDocument = User & Document;

export const UserSchema = SchemaFactory.createForClass(User);
