import { JwtService } from '@nestjs/jwt';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { User } from '../models/user/user.schema';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { VerifyOtpResetPasswordDto } from './dto/verify-otp-reset-password.dto';
import { IUser } from 'src/models/user/interfaces/user.interface';
import { UserService } from 'src/models/user/user.service';
import { CreateUserDto } from 'src/models/user/dto/create-user.dto';
import { EmailService } from 'src/shared/email/email.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly userService: UserService,
    private readonly emailService: EmailService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user: User = await this.userService.findByEmailWithPassword(email);
    if (user && user.isActive) {
      const isPasswordMatching = await bcrypt.compare(password, user.password);
      if (isPasswordMatching) {
        const { ...result } = (user as any).toObject();
        return result;
      }
    }
    return null;
  }

  async login(user: IUser) {
    const userData = await this.userService.findByEmail(user.email);
    const payload = { email: user.email, sub: user._id };
    const role =
      (userData as any)?.role || (userData as any)?.type || 'investor';
    const permissions =
      role === 'supervisor'
        ? [
            'athletes:crud',
            'campaigns:crud',
            'admins:create',
            'admins:delete',
            'admins:update-role',
            'ops:authorize',
          ]
        : role === 'admin'
        ? ['athletes:create', 'campaigns:create', 'stats:view']
        : [];

    return {
      token: this.jwtService.sign(payload),
      user: {
        id: String((userData as any)?._id),
        email: user.email,
        name: (userData as any)?.name,
        role,
        permissions,
      },
    };
  }

  // Signup method that registers a new user
  async signup(user: CreateUserDto) {
    // Hash the password before storing it
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(user.password, saltRounds);

    // Check if user already exists
    const existingUser = await this.userService.findByEmailWithPassword(
      user.email,
    );

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Store the new user
    const createdUser = await this.userService.create({
      ...user,
      password: hashedPassword,
    });

    return createdUser;
  }

  // Registration method
  async register(registerUserDto: RegisterUserDto): Promise<User> {
    const { email, name, type } = registerUserDto;

    // Generate OTP
    const otp = this.generateOtp();

    // Set OTP expiration time (15 minutes from now)
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Check if user already exists
    const existingUser = await this.userService.findByEmail(email);

    if (existingUser) {
      // Update existing user's OTP using findOneAndUpdate
      const updateData: any = {
        otp,
        otpExpiresAt,
      };

      // If user never completed verification, we can update their name and type too
      if (!existingUser.otpVerified) {
        updateData.name = name;
        updateData.type = type;
      }

      // Use updateOneByEmail to update the existing user
      const updatedUser = await this.userService.updateOneByEmail(
        email,
        updateData,
      );

      // Send OTP via email
      await this.emailService.sendVerificationCode(email, otp);
      console.log(updatedUser);

      return updatedUser;
    }

    // Create new user if email doesn't exist
    const createdUser = await this.userService.create({
      email,
      name,
      otp,
      type,
      otpExpiresAt,
    });

    // Send OTP via email
    await this.emailService.sendVerificationCode(email, otp);

    return createdUser;
  }

  // OTP verification method
  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<User> {
    const { email, otp } = verifyOtpDto;

    const user = await this.userService.findByEmail(email);
    if (user.otpExpiresAt < new Date())
      throw new BadRequestException('OTP has expired.');
    if (!user) throw new BadRequestException('User not found.');
    if (user.otpVerified)
      throw new BadRequestException('User is already verified.');
    if (user.otp !== otp) throw new BadRequestException('Invalid OTP.');

    user.otpVerified = true;
    user.otp = undefined;
    user.otpExpiresAt = undefined;

    await user.save();

    return user;
  }

  // Helper method to generate OTP
  private generateOtp(): number {
    return Math.floor(1000 + Math.random() * 9000); // 4-digit OTP
  }

  async setPassword(updatePasswordDto: UpdatePasswordDto): Promise<User> {
    const { email, password } = updatePasswordDto;

    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    if (!user.isActive) {
      throw new BadRequestException(
        'User is not active. Please verify your email.',
      );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    await user.save();

    return user;
  }

  async setResetPasswordNewPassword(
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<User> {
    const user = await this.userService.findOneBy({
      email: updatePasswordDto.email,
    });

    // Hash the new password
    const hashedPassword = await bcrypt.hash(updatePasswordDto.password, 10);

    // Update the user's password and clear OTP fields
    user.password = hashedPassword;
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpires = undefined;

    return await user.save();
  }
  async completeProfile(
    email: string,
    profileData: CompleteProfileDto,
  ): Promise<User> {
    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    // Update the profile
    user.profile = profileData;
    user.profileCompleted = true;

    await user.save();

    return user;
  }

  async requestPasswordReset(
    requestPasswordResetDto: RequestPasswordResetDto,
  ): Promise<void> {
    const { email } = requestPasswordResetDto;

    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new BadRequestException('Email address not found.');
    }

    // Generate a secure OTP
    const otp = this.generateOtp();

    // Set OTP and expiration on user
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpires = new Date(Date.now() + 15 * 60 * 1000); // OTP valid for 10 minutes

    await user.save();

    // Send OTP via email
    await this.sendResetPasswordOtpEmail(user.email, otp);
  }

  private async sendResetPasswordOtpEmail(
    email: string,
    otp: number,
  ): Promise<void> {
    await this.emailService.sendPasswordResetCode(email, otp);
  }

  async verifyOtpAndResetPassword(
    verifyOtpResetPasswordDto: VerifyOtpResetPasswordDto,
  ): Promise<void> {
    const { email, otp } = verifyOtpResetPasswordDto;

    const user = await this.userService.findOneBy({
      email,
      resetPasswordOtp: otp,
      resetPasswordOtpExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired OTP.');
    }

    // Hash the new password
    // const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password and clear OTP fields
    // user.password = hashedPassword;
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpires = undefined;

    await user.save();

    // Optionally send a confirmation email
    await this.emailService.verifyOtpAndResetPassword(user.email);
  }

  async validateGoogleUser(profile: any): Promise<any> {
    // Find the user by Google ID
    let user: User = await this.userService.findOneBy({
      googleId: profile.googleId,
    });

    if (!user) {
      // If user doesn't exist, create a new one
      user = await this.userService.create({
        email: profile.email,
        name: profile.firstName + profile.lastName,
        googleId: profile.googleId,
        isActive: true, // Mark the user as active
        picture: profile.picture,
      });
    }

    return user;
  }

  // Generate JWT token for authenticated user
  async googleLogin(user: any) {
    const payload = { email: user.email, sub: user._id };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }
}
