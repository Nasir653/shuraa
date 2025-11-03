// src/common/services/token.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: string;
  email: string;
  roleId?: string;
}

@Injectable()
export class TokenService {
  private readonly jwtSecret = 'defaultSecret'; // ✅ Same as JwtStrategy
  private readonly jwtRefreshSecret = 'defaultRefreshSecret'; // ✅ For refresh tokens

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) { }

  generateAccessToken(userId: string, email: string, roleId?: string): string {
    const payload: JwtPayload = { sub: userId, email, roleId };

    return this.jwtService.sign(payload, {
      secret: this.jwtSecret,
      expiresIn: '24h',
    });
  }

  generateRefreshToken(userId: string): string {
    return this.jwtService.sign(
      { sub: userId },
      {
        secret: this.jwtRefreshSecret,
        expiresIn: '7d',
      },
    );
  }

  verifyAccessToken(token: string): JwtPayload {
    try {
      return this.jwtService.verify<JwtPayload>(token, {
        secret: this.jwtSecret,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): { sub: string } {
    try {
      return this.jwtService.verify(token, {
        secret: this.jwtRefreshSecret,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
