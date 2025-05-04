import { Injectable } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';

@Injectable()
export class EmailService {
  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  }

  async sendVerificationCode(email: string, otp: number) {
    const msg = {
      to: email,
      from: process.env.SENDER_EMAIL,
      subject: 'Welcome to champify ✔',
      text: 'welcome ',
      html: `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome Email</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 0;
                }
                .container {
                    background-color: #ffffff;
                    margin: 0 auto;
                    padding: 20px;
                    max-width: 600px;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                }
                .header {
                    background-color: #38B45C;
                    color: white;
                    padding: 10px;
                    text-align: center;
                }
                .header h1{
                  color: white !important
                }
                .content {
                    padding: 20px;
                    text-align: center;
                }
                .otp {
                    font-size: 24px;
                    font-weight: bold;
                    color: #38B45C;
                    margin: 20px 0;
                }
                .footer {
                    background-color: #f4f4f4;
                    color: #777777;
                    padding: 10px;
                    text-align: center;
                }
                .footer a {
                    color: #38B45C;
                    text-decoration: none;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="color:white">Welcome to Champify</h1>
                </div>
                <div class="content">
                    <h2>Hi,</h2>
                    <p>Thank you for registering with us! Please use the OTP below to verify your email address:</p>
                    <div class="otp">${otp}</div>
                    <p>This OTP is valid for the next 10 minutes. If you did not request this, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>If you have any questions, feel free to <a href="mailto:support@company.com">contact our support team</a>.</p>
                    <p>&copy; 2025 Champify. All Rights Reserved.</p>
                </div>
            </div>
        </body>
        </html>`,
    };
    await sgMail.send(msg);
    return { email };
  }

  async sendPasswordResetCode(email: string, otp: number): Promise<void> {
    const msg = {
      to: email,
      from: process.env.SENDER_EMAIL,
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
      from: process.env.SENDER_EMAIL,
      subject: 'Your Password Has Been Changed',
      html: `
        <p>Your password has been successfully changed.</p>
        <p>If you did not perform this action, please contact support immediately.</p>
      `,
    };

    await sgMail.send(msg);
  }
}
