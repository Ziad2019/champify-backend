import { Injectable, Logger } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly senderEmail: string;
  private readonly senderName: string;

  constructor() {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) {
      this.logger.warn(
        'SendGrid API key is not defined in environment variables. Email sending will be skipped.',
      );
    } else {
      sgMail.setApiKey(apiKey);
    }

    // Use a domain-specific email rather than generic no-reply
    this.senderEmail = process.env.SENDER_EMAIL || 'support@champify.com';
    this.senderName = process.env.SENDER_NAME || 'Champify Support';
    this.logger.log(
      `Email service initialized with sender: ${this.senderName} <${this.senderEmail}>`,
    );
  }

  async sendVerificationCode(email: string, otp: number) {
    if (!process.env.SENDGRID_API_KEY) {
      this.logger.warn(`Skipping email to ${email} (SendGrid not configured)`);
      return { email };
    }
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
    try {
      await sgMail.send(msg);
    } catch (err: any) {
      this.logger.error(`Failed to send email to ${email}: ${err.message}`);
    }
    return { email };
  }

  async sendPasswordResetCode(email: string, otp: number): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      this.logger.warn(`Skipping password reset email to ${email}`);
      return;
    }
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

    try {
      await sgMail.send(msg);
    } catch (err: any) {
      this.logger.error(`Failed to send password reset email: ${err.message}`);
    }
  }

  async verifyOtpAndResetPassword(email: string) {
    if (!process.env.SENDGRID_API_KEY) {
      this.logger.warn(`Skipping password changed email to ${email}`);
      return;
    }
    const msg = {
      to: email,
      from: {
        email: this.senderEmail,
        name: this.senderName,
      },
      subject: 'Champify Security Alert - Password Changed',
      text: `Hello,\n\nThis message confirms that the password for your Champify account has been changed successfully.\n\nIf you did not make this change, please contact our support team immediately at support@champify.com.\n\nThe Champify Team`,
      html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
              <title>Champify Password Changed</title>
              <style>
                @media only screen and (max-width: 620px) {
                  table.body {
                    width: 100%;
                    min-width: 100%;
                  }
                }
              </style>
            </head>
            <body style="background-color: #f6f6f6; font-family: sans-serif; -webkit-font-smoothing: antialiased; line-height: 1.4; margin: 0; padding: 0; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%;">
              <span style="color: transparent; display: none; height: 0; max-height: 0; max-width: 0; opacity: 0; overflow: hidden; mso-hide: all; visibility: hidden; width: 0;">Your Champify account password has been changed successfully.</span>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 3px; max-width: 600px; width: 100%; margin: 0 auto;" width="100%">
                      <tr>
                        <td style="padding: 20px;">
                          <div style="color: #333333; font-size: 16px; margin-bottom: 10px;">Hello,</div>
                          <div style="color: #333333; font-size: 16px; margin-bottom: 20px;">This message confirms that the password for your Champify account has been changed successfully.</div>
                          <div style="color: #333333; font-size: 16px; font-weight: bold; margin-bottom: 30px;">If you did not make this change, please contact our support team immediately.</div>
                          <div style="color: #666666; font-size: 14px; border-top: 1px solid #dddddd; padding-top: 15px; margin-top: 20px;">
                            <p>The Champify Team<br>support@champify.com</p>
                            <p style="font-size: 12px; color: #999999;">
                              This is a transactional email related to your Champify account. <br>
                              &copy; 2023 Champify. All rights reserved.
                            </p>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `,
      mailSettings: {
        sandboxMode: {
          enable: false,
        },
      },
      trackingSettings: {
        clickTracking: {
          enable: true,
        },
        openTracking: {
          enable: true,
        },
      },
    };

    try {
      await sgMail.send(msg);
    } catch (err: any) {
      this.logger.error(`Failed to send password changed email: ${err.message}`);
    }
  }
}
