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
import { IUser } from 'src/shared/interfaces/User.interface';
import { UserService } from 'src/models/user/user.service';
import { CreateUserDto } from 'src/models/user/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly userService: UserService,
    // private readonly mailerService: MailerService
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user: User = await this.userService.findByEmailWithPassword(email);

    if (user && user.isActive) {
      const isPasswordMatching = await bcrypt.compare(password, user.password);
      if (isPasswordMatching) {
        const { password, ...result } = (user as any).toObject();
        return result;
      }
    }
    return null;
  }

  async login(user: IUser) {
    const payload = { email: user.email, sub: user._id };

    return {
      token: this.jwtService.sign(payload),
    };
  }

  // Signup method that registers a new user
  async signup(user: CreateUserDto) {
    // Hash the password before storing it

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('user.password', saltRounds);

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
    // return plainToInstance(CreateUserDto, createdUser);
  }

  // Registration method
  async register(registerUserDto: RegisterUserDto): Promise<User> {
    const { email, name, type } = registerUserDto;

    // Generate OTP
    const otp = this.generateOtp();

    // Set OTP expiration time (e.g., 15 minutes from now)
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Create new user
    const createdUser = this.userService.create({
      email,
      name,
      otp,
      type,
      otpExpiresAt,
    });
    // Send OTP via email
    await this.sendOtpEmail(email, otp);

    return createdUser;
  }

  // OTP verification method
  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<User> {
    const { email, otp } = verifyOtpDto;

    const user = await this.userService.findOne(email);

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

  private async sendOtpEmail(email: string, otp: number): Promise<void> {
    // this.mailerService
    //   .sendMail({
    //     to: email,
    //     from: 'alyahmedgomaa@gmail.com',
    //     subject: 'Welcome to champify ✔',
    //     text: 'welcome ',
    //     html: `<!DOCTYPE html>
    //     <html lang="en">
    //     <head>
    //         <meta charset="UTF-8">
    //         <meta name="viewport" content="width=device-width, initial-scale=1.0">
    //         <title>Welcome Email</title>
    //         <style>
    //             body {
    //                 font-family: Arial, sans-serif;
    //                 background-color: #f4f4f4;
    //                 margin: 0;
    //                 padding: 0;
    //             }
    //             .container {
    //                 background-color: #ffffff;
    //                 margin: 0 auto;
    //                 padding: 20px;
    //                 max-width: 600px;
    //                 box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    //             }
    //             .header {
    //                 background-color: #38B45C;
    //                 color: white;
    //                 padding: 10px;
    //                 text-align: center;
    //             }
    //             .header h1{
    //               color: white !important
    //             }
    //             .content {
    //                 padding: 20px;
    //                 text-align: center;
    //             }
    //             .otp {
    //                 font-size: 24px;
    //                 font-weight: bold;
    //                 color: #38B45C;
    //                 margin: 20px 0;
    //             }
    //             .footer {
    //                 background-color: #f4f4f4;
    //                 color: #777777;
    //                 padding: 10px;
    //                 text-align: center;
    //             }
    //             .footer a {
    //                 color: #38B45C;
    //                 text-decoration: none;
    //             }
    //         </style>
    //     </head>
    //     <body>
    //         <div class="container">
    //             <div class="header">
    //                 <h1 style="color:white">Welcome to Champify</h1>
    //             </div>
    //             <div class="content">
    //                 <h2>Hi,</h2>
    //                 <p>Thank you for registering with us! Please use the OTP below to verify your email address:</p>
    //                 <div class="otp">${otp}</div>
    //                 <p>This OTP is valid for the next 10 minutes. If you did not request this, please ignore this email.</p>
    //             </div>
    //             <div class="footer">
    //                 <p>If you have any questions, feel free to <a href="mailto:support@company.com">contact our support team</a>.</p>
    //                 <p>&copy; 2025 Champify. All Rights Reserved.</p>
    //             </div>
    //         </div>
    //     </body>
    //     </html>`,
    //   })
    //   .then((res) => {})
    //   .catch((err) => {});
  }

  async setPassword(updatePasswordDto: UpdatePasswordDto): Promise<User> {
    const { email, password } = updatePasswordDto;

    const user = await this.userService.findOne(email);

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
    const user = await this.userService.findOne(email);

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

    const user = await this.userService.findOne(email);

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
    // await this.mailerService.sendMail({
    //   to: email,
    //   from: 'no-reply@champify.com',
    //   subject: 'Password Reset OTP',
    //   html: `
    //     <p>You have requested to reset your password. Use the OTP below to reset it:</p>
    //     <h3>${otp}</h3>
    //     <p>This OTP is valid for the next 10 minutes.</p>
    //     <p>If you did not request this, please ignore this email.</p>
    //   `,
    // });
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
    // await this.mailerService.sendMail({
    //   to: user.email,
    //   from: 'no-reply@yourdomain.com',
    //   subject: 'Your Password Has Been Changed',
    //   html: `
    //     <p>Your password has been successfully changed.</p>
    //     <p>If you did not perform this action, please contact support immediately.</p>
    //   `,
    // });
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
        // picture: profile.picture,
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
