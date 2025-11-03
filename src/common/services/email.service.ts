// src/common/services/email.service.ts
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  /**
   * Send OTP email
   */
  async sendOtpEmail(email: string, code: string, purpose: string): Promise<void> {
    const subject = this.getOtpSubject(purpose);
    const html = this.getOtpEmailTemplate(code, purpose);

    try {
      await this.transporter.sendMail({
        from: `"${process.env.APP_NAME || 'My App'}" <${process.env.EMAIL_FROM || 'noreply@app.com'}>`,
        to: email,
        subject,
        html,
      });

      this.logger.log(`OTP email sent to ${email} for ${purpose}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${email}:`, error.message);
      throw new Error('Failed to send OTP email');
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    const html = this.getWelcomeEmailTemplate(firstName);

    try {
      await this.transporter.sendMail({
        from: `"${process.env.APP_NAME || 'My App'}" <${process.env.EMAIL_FROM || 'noreply@app.com'}>`,
        to: email,
        subject: 'Welcome to Our Platform!',
        html,
      });

      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}:`, error.message);
      throw new Error('Failed to send welcome email');
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const html = this.getPasswordResetEmailTemplate(resetUrl);

    try {
      await this.transporter.sendMail({
        from: `"${process.env.APP_NAME || 'My App'}" <${process.env.EMAIL_FROM || 'noreply@app.com'}>`,
        to: email,
        subject: 'Reset Your Password',
        html,
      });

      this.logger.log(`Password reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${email}:`, error.message);
      throw new Error('Failed to send password reset email');
    }
  }

  /**
   * Send generic email
   */
  async sendEmail(
    to: string,
    subject: string,
    html: string,
    from?: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: from || `"${process.env.APP_NAME || 'My App'}" <${process.env.EMAIL_FROM || 'noreply@app.com'}>`,
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${to}: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error.message);
      throw new Error('Failed to send email');
    }
  }

  /**
   * Get OTP email subject based on purpose
   */
  private getOtpSubject(purpose: string): string {
    switch (purpose) {
      case 'SIGNUP':
        return 'Verify Your Email - Welcome!';
      case 'LOGIN':
        return 'Your Login Code';
      case 'RESET_PASSWORD':
        return 'Reset Your Password';
      case 'VERIFY_EMAIL':
        return 'Verify Your Email Address';
      default:
        return 'Your Verification Code';
    }
  }

  /**
   * OTP email template
   */
  private getOtpEmailTemplate(code: string, purpose: string): string {
    const appName = process.env.APP_NAME || 'Our App';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verification Code</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
              line-height: 1.6;
              color: #333;
              margin: 0;
              padding: 0;
              background-color: #f4f4f4;
            }
            .container {
              max-width: 600px;
              margin: 40px auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 40px 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 600;
            }
            .content {
              padding: 40px 30px;
            }
            .code-box {
              background: #f8f9fa;
              border: 2px dashed #667eea;
              border-radius: 8px;
              padding: 30px;
              text-align: center;
              margin: 30px 0;
            }
            .code {
              font-size: 36px;
              font-weight: bold;
              letter-spacing: 8px;
              color: #667eea;
              font-family: 'Courier New', monospace;
            }
            .info {
              background: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .footer {
              background: #f8f9fa;
              padding: 20px 30px;
              text-align: center;
              color: #666;
              font-size: 12px;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: #667eea;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Verification Code</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>Your verification code is:</p>
              <div class="code-box">
                <div class="code">${code}</div>
              </div>
              <div class="info">
                ⏰ This code will expire in <strong>10 minutes</strong>
              </div>
              <p>Enter this code to complete your ${purpose.toLowerCase().replace('_', ' ')}.</p>
              <p>If you didn't request this code, please ignore this email or contact support if you have concerns.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
              <p>This is an automated message, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Welcome email template
   */
  private getWelcomeEmailTemplate(firstName: string): string {
    const appName = process.env.APP_NAME || 'Our App';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #667eea; color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to ${appName}!</h1>
            </div>
            <div class="content">
              <p>Hi ${firstName},</p>
              <p>Welcome aboard! We're excited to have you with us.</p>
              <p>Your account has been successfully created and you're all set to get started.</p>
              <a href="${process.env.APP_URL || 'http://localhost:3000'}/dashboard" class="button">Get Started</a>
              <p>If you have any questions, feel free to reach out to our support team.</p>
              <p>Best regards,<br>The ${appName} Team</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Password reset email template
   */
  private getPasswordResetEmailTemplate(resetUrl: string): string {
    const appName = process.env.APP_NAME || 'Our App';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; padding: 12px 30px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔑 Reset Your Password</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <a href="${resetUrl}" class="button">Reset Password</a>
              <div class="warning">
                ⚠️ This link will expire in <strong>1 hour</strong> for security reasons.
              </div>
              <p>If you didn't request a password reset, please ignore this email or contact support immediately.</p>
              <p>Best regards,<br>The ${appName} Team</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
