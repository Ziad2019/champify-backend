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
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly userService: UserService,
    private readonly emailService: EmailService,
    private readonly i18n: I18nService,
  ) {}
// Validate user credentials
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
      message: await this.i18n.t('auth.messages.loginSuccess'),
    };
  }

  // Signup (used only for manual admin/investor creation)
  async signup(dto: CreateUserDto) {
    const existingUser = await this.userService.findByEmail(dto.email);
    if (existingUser)
      throw new ConflictException(await this.i18n.t('auth.messages.emailExists'));

    const hashed = await bcrypt.hash(dto.password, 10);
    const createdUser = await this.userService.create({
      ...dto,
      password: hashed,
    });

    (createdUser as any)._message = await this.i18n.t('auth.messages.signupSuccess');
    return createdUser;
  }

  // Registration flow (with OTP)
  async register(dto: RegisterUserDto): Promise<any> {
    // Destructure data
    const { email, name, type } = dto;
    
    // Generate OTP and expiration
    const otp = this.generateOtp();
    console.log('Generated OTP for registration:', otp);
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
// Check if user already exists
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      console.log(existingUser)
      const payload = { email: existingUser.email, sub: existingUser._id };
      const updateData = { otp, otpExpiresAt, name, type };
      const updatedUser = await this.userService.updateOneByEmail(email, updateData);
      await this.emailService.sendVerificationCode(email, otp);
      return {
        token: this.jwtService.sign(payload),
        updatedUser
      };
    }
// Create new user with OTP
    const created = await this.userService.create({ email, name, type, otp, otpExpiresAt });
    await this.emailService.sendVerificationCode(email, otp);
    return created;
  }

  // OTP verification method
  async verifyOtp(dto: VerifyOtpDto): Promise<User> {
    // Destructure data
    const { email, otp } = dto;
    // Find user by email
    const user = await this.userService.findByEmail(email);
// Validate OTP
    if (!user)
      throw new BadRequestException(await this.i18n.t('auth.messages.userNotFound'));
    if (user.otpExpiresAt < new Date())
      throw new BadRequestException(await this.i18n.t('auth.messages.otpExpired'));
    if (user.otpVerified)
      throw new BadRequestException(await this.i18n.t('auth.messages.otpAlreadyVerified'));
    if (user.otp !== otp)
      throw new BadRequestException(await this.i18n.t('auth.messages.otpInvalid'));
// Mark OTP as verified
    user.otpVerified = true;
    // Reset OTP
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    // Save user
    await user.save();
    // Return user with success message
    (user as any)._message = await this.i18n.t('auth.messages.otpVerified');
    return user;
  }

  // Helper method to generate OTP
  private generateOtp(): number {
    return Math.floor(1000 + Math.random() * 9000); // 4-digit OTP
  }
  // Set initial password after email verification
  async setPassword(dto: UpdatePasswordDto): Promise<User> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user)
      throw new BadRequestException(await this.i18n.t('auth.messages.userNotFound'));
    if (!user.isActive)
      throw new BadRequestException(await this.i18n.t('auth.messages.userInactive'));

    user.password = await bcrypt.hash(dto.password, 10);
    await user.save();
    (user as any)._message = await this.i18n.t('auth.messages.passwordResetSuccess');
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
  // 
  async completeProfile(email: string, data: CompleteProfileDto): Promise<User> {
    const user = await this.userService.findByEmail(email);
    if (!user)
      throw new BadRequestException(await this.i18n.t('auth.messages.userNotFound'));
    user.profile = data;
    console.log(user.profile)
    user.profileCompleted = true;
    await user.save();
    (user as any)._message = await this.i18n.t('auth.messages.profileCompleted');
    return user;
  }

  // Request password reset by email
  async requestPasswordReset(dto: RequestPasswordResetDto): Promise<void> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user)
      throw new BadRequestException(await this.i18n.t('auth.messages.userNotFound'));

    const otp = this.generateOtp();
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    await this.emailService.sendPasswordResetCode(user.email, otp);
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
      message: await this.i18n.t('auth.messages.googleLoginSuccess'),
      user,
    };
  }
}
