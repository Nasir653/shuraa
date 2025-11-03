// src/api/auth/auth.service.ts
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  BadGatewayException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthRepository } from './auth.repository';
import { TokenService } from '../../common/services/token.service';
import { EmailService } from '../../common/services/email.service';
import { DeviceInfoDto } from './dto/request/register.dto';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  // OTP Configuration
  private readonly OTP_LENGTH = 6;
  private readonly OTP_EXPIRY_MINUTES: number;
  private readonly MAX_OTP_ATTEMPTS = 3;
  private readonly MAX_OTP_PER_HOUR = 5;

  // Session Configuration
  private readonly MAX_SESSIONS: number;
  private readonly SESSION_TTL_DAYS: number;

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {
    this.OTP_EXPIRY_MINUTES = this.configService.get('otp.expiryMinutes') || 10;
    this.MAX_SESSIONS = this.configService.get('session.maxPerUser') || 5;
    this.SESSION_TTL_DAYS = this.configService.get('session.ttlDays') || 7;
  }

  // ==================== LOGIN FLOW WITH AUTO-REGISTRATION ====================

  async sendLoginOtp(email: string): Promise<{
    success: boolean;
    message: string;
    step: string;
    isNewUser?: boolean;
  }> {
    // Check if user exists
    let user = await this.authRepository.findUserByEmail(email);

    // ✅ If user doesn't exist, create new user
    if (!user) {
      user = await this.createNewUser(email);
      
      // Send OTP
      await this.sendOtp(email, 'LOGIN', user.id);

      return {
        success: true,
        message: 'New account created. OTP sent to your email',
        step: 'verify-otp',
        isNewUser: true,
      };
    }

    // ✅ If user exists, check status
    if (user.status !== 'ACTIVE') {
      throw new BadRequestException(
        `Account is ${user.status.toLowerCase()}. Please contact admin.`,
      );
    }

    // Send OTP to existing user
    await this.sendOtp(email, 'LOGIN', user.id);

    return {
      success: true,
      message: 'OTP sent to your email',
      step: 'verify-otp',
      isNewUser: false,
    };
  }

  // ✅ Create new user with default role
  private async createNewUser(email: string) {
    // Get default USER role
    const userRole = await this.authRepository.findRoleByName('USER');

    if (!userRole) {
      throw new BadRequestException('Default user role not found. Please contact admin.');
    }

    // // Generate temporary values
    // const tempPassword = crypto.randomBytes(32).toString('hex');
    // const [firstName, domain] = email.split('@');

    // Create user
    const user = await this.authRepository.createUser({
      email,
      status: 'ACTIVE',
      isEmailVerified: false,
      role: {
        connect: { id: userRole.id },
      },
    });

    return user;
  }

  async verifyOtpAndLogin(
    email: string,
    otp: string,
    ipAddress: string,
    location: string,
    deviceInfo: DeviceInfoDto,
  ): Promise<any> {
    // Verify OTP
    const isValid = await this.verifyOtp(email, otp, 'LOGIN');

    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Get user
    const user = await this.authRepository.findUserByEmail(email);

    if (!user || !user.email) {
      throw new UnauthorizedException('User not found');
    }

    // Check user status
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        `Account is ${user.status.toLowerCase()}. Please contact admin.`,
      );
    }

    // ✅ Mark email as verified on first login
    if (!user.isEmailVerified) {
      await this.authRepository.updateUser(user.id, {
        isEmailVerified: true,
      });
    }

    // Generate tokens
    const accessToken = this.tokenService.generateAccessToken(
      user.id,
      user.email,
      user.roleId || undefined,
    );
    const refreshToken = this.tokenService.generateRefreshToken(user.id);

    // Create session
    await this.createSession(
      user.id,
      refreshToken,
      deviceInfo,
      ipAddress,
      location,
    );

    // Sanitize user data
    const { password, mfaSecret, ...sanitizedUser } = user;

    return {
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: sanitizedUser,
    };
  }

  // ==================== OTP METHODS ====================

  private async sendOtp(
    email: string,
    purpose: string,
    userId?: string,
  ): Promise<void> {
    // Rate limiting check
    if (userId) {
      const recentOtpCount =
        await this.authRepository.countUserOtpsInTimeframe(userId, 60);

      if (recentOtpCount >= this.MAX_OTP_PER_HOUR) {
        throw new BadGatewayException(
          'Too many OTP requests. Please try again after 1 hour.',
        );
      }
    }

    const code = this.generateOtp();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.OTP_EXPIRY_MINUTES);

    // Delete existing OTPs
    await this.authRepository.deleteUserOtps(email, purpose);

    // Create new OTP
    await this.authRepository.createOtp(email, code, purpose, expiresAt, userId);

    // Send email
    await this.emailService.sendOtpEmail(email, code, purpose);
  }

  private async verifyOtp(
    email: string,
    otp: string,
    purpose: string,
  ): Promise<boolean> {
    const findOtp = await this.authRepository.findValidOtp(email, otp, purpose);

    if (!findOtp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (findOtp.attempts >= this.MAX_OTP_ATTEMPTS) {
      await this.authRepository.markOtpAsUsed(findOtp.id);
      throw new BadRequestException(
        'Too many failed attempts. Please request a new OTP.',
      );
    }

    await this.authRepository.markOtpAsUsed(findOtp.id);

    return true;
  }

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // ==================== SESSION METHODS ====================

  private async createSession(
    userId: string,
    refreshToken: string,
    deviceInfo: any,
    ipAddress: string,
    location: string,
  ) {
    await this.enforceSessionLimit(userId);

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.SESSION_TTL_DAYS);

    return await this.authRepository.createSession({
      userId,
      refreshToken: tokenHash,
      status: 'ACTIVE',
      deviceId: deviceInfo?.deviceId,
      deviceName: deviceInfo?.deviceName,
      deviceType: deviceInfo?.deviceType,
      browser: deviceInfo?.browser,
      os: deviceInfo?.os,
      ipAddress,
      location,
      expiresAt,
    });
  }

  private async enforceSessionLimit(userId: string) {
    const count = await this.authRepository.countActiveSessions(userId);

    if (count >= this.MAX_SESSIONS) {
      const oldest = await this.authRepository.findOldestSession(userId);
      if (oldest) {
        await this.authRepository.revokeSession(oldest.id);
      }
    }
  }

  async getUserSessions(userId: string) {
    return await this.authRepository.getUserSessions(userId);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // ==================== TOKEN REFRESH ====================

  async refreshToken(refreshToken: string): Promise<{
    success: boolean;
    accessToken: string;
  }> {
    this.tokenService.verifyRefreshToken(refreshToken);

    const tokenHash = this.hashToken(refreshToken);
    const session =
      await this.authRepository.findSessionByRefreshToken(tokenHash);

    if (!session) {
      throw new UnauthorizedException('Invalid session');
    }

    if (session.status !== 'ACTIVE') {
      throw new UnauthorizedException('Session is not active');
    }

    if (session.expiresAt < new Date()) {
      await this.authRepository.revokeSession(session.id);
      throw new UnauthorizedException('Session expired');
    }

    if (!session.user.email) {
      throw new UnauthorizedException('User email is missing');
    }

    const accessToken = this.tokenService.generateAccessToken(
      session.user.id,
      session.user.email,
      session.user.roleId || undefined,
    );

    await this.authRepository.updateSession(session.id, {
      lastActivityAt: new Date(),
    });

    return {
      success: true,
      accessToken,
    };
  }

  // ==================== LOGOUT ====================

  async logout(sessionId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    await this.authRepository.revokeSession(sessionId);
    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  async logoutAll(userId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    await this.authRepository.revokeAllUserSessions(userId);
    return {
      success: true,
      message: 'Logged out from all devices',
    };
  }

  // ==================== CLEANUP METHODS ====================

  async cleanupExpiredOtps() {
    return this.authRepository.deleteExpiredOtps();
  }

  async cleanupExpiredSessions() {
    return this.authRepository.deleteExpiredSessions();
  }
}
