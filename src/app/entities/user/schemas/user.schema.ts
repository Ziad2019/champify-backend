import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Exclude } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { IProfile, IUser } from 'src/shared/interfaces/User.interface';

@Schema({ timestamps: true })
export class User extends Document implements IUser {
  _id: Types.ObjectId;

  @Prop({ required: true })
  userName: string;

  @Prop({ required: true, unique: true })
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
}
export type UserDocument = User & Document;

export const UserSchema = SchemaFactory.createForClass(User);
