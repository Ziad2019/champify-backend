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
      this.logger.error('SendGrid API key is not defined in environment variables');
    }
    sgMail.setApiKey(apiKey);
    
    // Use a domain-specific email rather than generic no-reply
    this.senderEmail = process.env.SENDER_EMAIL || 'support@champify.com';
    this.senderName = process.env.SENDER_NAME || 'Champify Support';
    this.logger.log(`Email service initialized with sender: ${this.senderName} <${this.senderEmail}>`);
  }

<<<<<<< HEAD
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
=======
  async sendVerificationCode(email: string, code: number) {
    try {
      const msg = {
        to: email,
        from: {
          email: this.senderEmail,
          name: this.senderName
        },
        subject: 'Welcome to Champify - Account Confirmation',
        text: `Hello,\n\nThank you for creating your Champify account. Your confirmation code is: ${code}\n\nPlease use this code to complete your registration process.\n\nIf you did not create an account with us, you can safely ignore this message.\n\nThe Champify Team\nsupport@champify.com`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
              <title>Champify Account Confirmation</title>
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
              <span style="color: transparent; display: none; height: 0; max-height: 0; max-width: 0; opacity: 0; overflow: hidden; mso-hide: all; visibility: hidden; width: 0;">Your Champify account confirmation code is inside - please complete your registration.</span>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 3px; max-width: 600px; width: 100%; margin: 0 auto;" width="100%">
                      <tr>
                        <td style="padding: 20px;">
                          <div style="color: #333333; font-size: 16px; margin-bottom: 10px;">Hello,</div>
                          <div style="color: #333333; font-size: 16px; margin-bottom: 20px;">Thank you for creating your Champify account. Please use the code below to complete your registration:</div>
                          <div style="background-color: #f0f0f0; border-radius: 4px; padding: 12px; font-size: 20px; text-align: center; margin: 30px 0; letter-spacing: 5px; font-weight: bold; color: #333333;">
                            ${code}
                          </div>
                          <div style="color: #333333; font-size: 16px; margin-bottom: 30px;">If you did not create an account with us, you can safely ignore this message.</div>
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
            enable: false
          }
        },
        trackingSettings: {
          clickTracking: {
            enable: true
          },
          openTracking: {
            enable: true
          }
        }
      };
      console.log(email);
      
      const result = await sgMail.send(msg);
      console.log(result);
      return result;
    } catch (error) {
      this.logger.error(`Failed to send verification code to ${email}: ${error.message}`);
      throw error;
    }
  }

  async sendPasswordResetCode(email: string, otp: number): Promise<void> {
    try {
      const msg = {
        to: email,
        from: {
          email: this.senderEmail,
          name: this.senderName
        },
        subject: 'Champify Account - Password Reset Request',
        text: `Hello,\n\nWe received a request to reset your Champify account password. Your password reset code is: ${otp}\n\nThis code will expire in 10 minutes for security purposes.\n\nIf you did not request a password reset, please secure your account and contact our support team at support@champify.com.\n\nThe Champify Team`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
              <title>Champify Password Reset</title>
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
              <span style="color: transparent; display: none; height: 0; max-height: 0; max-width: 0; opacity: 0; overflow: hidden; mso-hide: all; visibility: hidden; width: 0;">Your Champify password reset code is inside - valid for 10 minutes only.</span>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 3px; max-width: 600px; width: 100%; margin: 0 auto;" width="100%">
                      <tr>
                        <td style="padding: 20px;">
                          <div style="color: #333333; font-size: 16px; margin-bottom: 10px;">Hello,</div>
                          <div style="color: #333333; font-size: 16px; margin-bottom: 20px;">We received a request to reset your Champify account password. Please use this password reset code:</div>
                          <div style="background-color: #f0f0f0; border-radius: 4px; padding: 12px; font-size: 20px; text-align: center; margin: 30px 0; letter-spacing: 5px; font-weight: bold; color: #333333;">
                            ${otp}
                          </div>
                          <div style="color: #333333; font-size: 16px; margin-bottom: 10px;">This code will expire in 10 minutes for security purposes.</div>
                          <div style="color: #333333; font-size: 16px; font-weight: bold; margin-bottom: 30px;">If you did not request a password reset, please secure your account and contact our support team.</div>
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
            enable: false
          }
        },
        trackingSettings: {
          clickTracking: {
            enable: true
          },
          openTracking: {
            enable: true
          }
        }
      };
>>>>>>> 3a1c357a1616a5855caa0fb103e20f3126f36644

      await sgMail.send(msg);
    } catch (error) {
      this.logger.error(`Failed to send password reset OTP to ${email}: ${error.message}`);
      throw error;
    }
  }
  
  async verifyOtpAndResetPassword(email: string) {
<<<<<<< HEAD
    const msg = {
      to: email,
      from: process.env.SENDER_EMAIL,
      subject: 'Your Password Has Been Changed',
      html: `
        <p>Your password has been successfully changed.</p>
        <p>If you did not perform this action, please contact support immediately.</p>
      `,
    };
=======
    try {
      const msg = {
        to: email,
        from: {
          email: this.senderEmail,
          name: this.senderName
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
            enable: false
          }
        },
        trackingSettings: {
          clickTracking: {
            enable: true
          },
          openTracking: {
            enable: true
          }
        }
      };
>>>>>>> 3a1c357a1616a5855caa0fb103e20f3126f36644

      await sgMail.send(msg);
    } catch (error) {
      this.logger.error(`Failed to send password change confirmation to ${email}: ${error.message}`);
      throw error;
    }
  }
}
