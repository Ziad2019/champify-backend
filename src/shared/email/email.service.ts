import { Injectable } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';

@Injectable()
export class EmailService {
  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  }

  async sendVerificationCode(email: string, code: number) {
    const msg = {
      to: email,
      from: process.env.SENDER_EMAIL,
      subject: 'Your Verification Code',
      text: `Hello,\n\nYour verification code is: ${code}\n\nPlease use this code to complete your verification process.\n\nThank you!`,
    };
    return await sgMail.send(msg);
  }

  async sendPasswordResetCode(email: string, otp: number): Promise<void> {
    const msg = {
      to: email,
      from: 'no-reply@champify.com',
      subject: 'Password Reset OTP',
      html: `
        <p>You have requested to reset your password. Use the OTP below to reset it:</p>
        <h3>${otp}</h3>
        <p>This OTP is valid for the next 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    };

    await sgMail.send(msg);
  }
  async verifyOtpAndResetPassword(email: string) {
    const msg = {
      to: email,
      from: 'no-reply@yourdomain.com',
      subject: 'Your Password Has Been Changed',
      html: `
        <p>Your password has been successfully changed.</p>
        <p>If you did not perform this action, please contact support immediately.</p>
      `,
    };

    await sgMail.send(msg);
  }
}
