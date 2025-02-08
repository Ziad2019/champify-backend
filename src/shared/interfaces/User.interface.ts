import { Types } from 'mongoose';
export interface IUser {
  _id?: Types.ObjectId;
  userName: string;
  email: string;
  otp?: number;
  profile?: IProfile;
  otpExpiresAt?: Date;
  otpVerified?: boolean;
  isActive?: boolean;
  type?: string;
  profileCompleted?: boolean;
  resetPasswordOtp?: number;
  resetPasswordOtpExpires?: Date;
  password?: string; // Will be null for OAuth users
  googleId?: string; // This is populated if the user signs in via Google
  appleId?: string; // Will store Apple ID if signed up via Apple OAuth
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IProfile {
  favorite_sports: Array<any>;
  favorite_countries: Array<any>;
  invested_before: Boolean;
  invested_in?: string;
}

export enum UserType {
  INVESTOR = 'investor',
  ATHLETE = 'athlete',
}
