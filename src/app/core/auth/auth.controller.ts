import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterUserDto } from './dto/register-user.dto';
import { plainToInstance } from 'class-transformer';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { VerifyOtpResetPasswordDto } from './dto/verify-otp-reset-password.dto';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { CreateUserDto } from 'src/app/entities/user/dto/create-user.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() req) {
    return this.authService.login(req);
  }

  @Post('signup')
  async signup(@Body() req: CreateUserDto) {
    return this.authService.signup(req);
  }

  // Registration endpoint
  @Post('register')
  async register(@Body() registerUserDto: RegisterUserDto) {
    const user = await this.authService.register(registerUserDto);
    return plainToInstance(UserResponseDto, (user as any).toObject(), {
      excludeExtraneousValues: true,
    });
  }

  // OTP verification endpoint
  @Post('verify-otp')
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    const user = await this.authService.verifyOtp(verifyOtpDto);
    return user;
  }

  @Post('set-password')
  async setPassword(@Body() updatePasswordDto: UpdatePasswordDto) {
    const user = await this.authService.setPassword(updatePasswordDto);
    return plainToInstance(UserResponseDto, (user as any).toObject(), {
      excludeExtraneousValues: true,
    });
  }

  @Post('complete-profile')
  @UseGuards(JwtAuthGuard)
  async completeProfile(
    @Request() req,
    @Body() completeProfileDto: CompleteProfileDto
  ) {
    const user = await this.authService.completeProfile(
      req.user.email,
      completeProfileDto
    );
    return { message: 'Profile completed successfully', user };
  }

  @Post('request-password-reset')
  async requestPasswordReset(
    @Body() requestPasswordResetDto: RequestPasswordResetDto
  ) {
    await this.authService.requestPasswordReset(requestPasswordResetDto);
    return { message: 'Password reset OTP sent to your email.' };
  }

  // Verify OTP and reset password
  @Post('verify-otp-reset-password')
  async verifyOtpAndResetPassword(
    @Body() verifyOtpResetPasswordDto: VerifyOtpResetPasswordDto
  ) {
    await this.authService.verifyOtpAndResetPassword(verifyOtpResetPasswordDto);
    return { message: 'otp verified successfully.' };
  }

  @Post('set-reset-password-new-password')
  async setResetPasswordNewPassword(
    @Body() updatePasswordDto: UpdatePasswordDto
  ) {
    await this.authService.setResetPasswordNewPassword(updatePasswordDto);
    return { message: 'Password has been reset successfully.' };
  }

  // setResetPasswordNewPassword
  // Initiate Google OAuth2 login flow
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth(@Req() req) {
    // Initiates the Google OAuth2 login flow
  }

  // Handle the Google OAuth2 callback
  @Get('google/redirect')
  @UseGuards(GoogleAuthGuard)
  async googleAuthRedirect(@Req() req) {
    console.log('====================================');
    console.log(req.user);
    console.log('====================================');
    // User information is available in req.user
    return this.authService.googleLogin(req.user);
  }
}
