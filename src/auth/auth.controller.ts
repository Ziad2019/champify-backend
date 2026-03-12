import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Request,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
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
import { CreateUserDto } from 'src/models/user/dto/create-user.dto';
import { I18nService } from 'nestjs-i18n';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
        private authService: AuthService,
        private readonly i18n: I18nService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @ApiOperation({ summary: 'User login with email and password' })
  @ApiBody({
    schema: {
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        password: { type: 'string', example: 'StrongPass123' },
      },
    },
  })
  @ApiOkResponse({ description: 'JWT token and user info' })
  async login(@Body() req) {
    return this.authService.login(req);
  }

  // Admin email/password login (allows only users with type === 'admin')
  @UseGuards(LocalAuthGuard)
  @Post('admin/login')
  @ApiOperation({ summary: 'Admin login with email and password' })
  @ApiBody({
    schema: {
      properties: {
        email: { type: 'string', example: 'admin@example.com' },
        password: { type: 'string', example: 'StrongPass123' },
      },
    },
  })
  @ApiOkResponse({ description: 'JWT token and admin user info' })
  async adminLogin(@Request() req: any) {
    console.log(req);
    const user = req.user;
    if (!user || user.type !== 'admin') {
      throw new ForbiddenException(await this.i18n.t('auth.messages.adminAccessOnly'));
    }
    return this.authService.login(user);
  }

  @Post('signup')
  @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @ApiOperation({ summary: 'Create user (investor or admin)' })
  @ApiBody({
    schema: {
      properties: {
        name: { type: 'string', example: 'User' },
        email: { type: 'string', example: 'user@example.com' },
        password: { type: 'string', example: 'StrongPass123' },
        type: {
          type: 'string',
          enum: ['investor', 'admin'],
          example: 'investor',
        },
      },
      required: ['name', 'email', 'password', 'type'],
    },
  })
  async signup(@Body() req: CreateUserDto) {
    return this.authService.signup(req);
  }

  // Create admin (email + password)
  @Post('admin/create')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @ApiOperation({ summary: 'Create an admin user (email and password)' })
  @ApiBody({
    schema: {
      properties: {
        name: { type: 'string', example: 'Admin' },
        email: { type: 'string', example: 'admin@example.com' },
        password: { type: 'string', example: 'StrongPass123' },
      },
      required: ['name', 'email', 'password'],
    },
  })
  async createAdmin(
    @Body() body: { name: string; email: string; password: string },
  ) {
    return this.authService.signup({
      name: body.name,
      email: body.email,
      password: body.password,
      type: 'admin' as any,
      isActive: true,
    } as any);
  }

  // Registration endpoint
  @Post('register')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @ApiOperation({ summary: 'Register user (OTP verification flow)' })
  async register(@Body() registerUserDto: RegisterUserDto) {
    const user = await this.authService.register(registerUserDto);
    // return plainToInstance(UserResponseDto, (user as any).toObject(), {
    //   excludeExtraneousValues: true,
    // });
    return user;
  }

  // OTP verification endpoint
  @Post('verify-otp')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    const user = await this.authService.verifyOtp(verifyOtpDto);
    return user;
  }

  @Post('set-password')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  async setPassword(@Body() updatePasswordDto: UpdatePasswordDto) {
    const user = await this.authService.setPassword(updatePasswordDto);
    return plainToInstance(UserResponseDto, (user as any).toObject(), {
      excludeExtraneousValues: true,
    });
  }

  @Post('complete-profile')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Complete user profile (JWT required)' })
  @UseGuards(JwtAuthGuard)
  async completeProfile(
    @Request() req,
    @Body() completeProfileDto: CompleteProfileDto,
  ) {
    const user = await this.authService.completeProfile(
      req.user.email,
      completeProfileDto,
    );
    return  user ;
  }

  @Post('request-password-reset')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  async requestPasswordReset(
    @Body() requestPasswordResetDto: RequestPasswordResetDto,
  ) {
    await this.authService.requestPasswordReset(requestPasswordResetDto);
    return { message: 'Password reset OTP sent to your email.' };
  }

  // Verify OTP and reset password
  @Post('verify-otp-reset-password')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  async verifyOtpAndResetPassword(
    @Body() verifyOtpResetPasswordDto: VerifyOtpResetPasswordDto,
  ) {
    await this.authService.verifyOtpAndResetPassword(verifyOtpResetPasswordDto);
    return { message: 'otp verified successfully.' };
  }

  @Post('set-reset-password-new-password')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  async setResetPasswordNewPassword(
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    await this.authService.setResetPasswordNewPassword(updatePasswordDto);
    return { message: 'Password has been reset successfully.' };
  }

  // setResetPasswordNewPassword
  // Initiate Google OAuth2 login flow
  @Get('google')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @UseGuards(GoogleAuthGuard)
  async googleAuth(@Req() req: any) {
    console.log('====================================');
    console.log(req.user);
    console.log('====================================');
    // Initiates the Google OAuth2 login flow
  }

  // Handle the Google OAuth2 callback
  @Get('google/redirect')
    @ApiQuery({
      name: 'lang',
      required: false,
      enum: ['ar', 'en'],
      description: 'Language code for translation',
      example: 'en',
    })
  @UseGuards(GoogleAuthGuard)
  async googleAuthRedirect(@Req() req: any) {
    console.log('====================================');
    console.log(req.user);
    console.log('====================================');
    // User information is available in req.user
    return this.authService.googleLogin(req.user);
  }
}
