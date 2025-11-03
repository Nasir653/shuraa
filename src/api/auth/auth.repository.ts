// src/api/auth/repositories/auth.repository.ts
import { Injectable } from '@nestjs/common';

import { Prisma } from '@prisma/client';
import { SessionStatus } from '../auth/enums/session-status.enum';
import { PrismaService } from '../../prisma.service';


@Injectable()
export class AuthRepository {
  constructor(private prisma: PrismaService) {}

  // ==================== USER OPERATIONS ====================

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
  }

  async findUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
  }

  async findUserByPhone(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
      include: { role: true },
    });
  }

  async findUserByEmiratesId(emiratesId: string) {
    return this.prisma.user.findUnique({
      where: { emiratesId },
      include: { role: true },
    });
  }

  async createUser(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({
      data,
      include: { role: true },
    });
  }

  async updateUser(id: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });
  }

  // ==================== OTP OPERATIONS ====================

  async createOtp(
    email: string,
    otp: string,
    purpose: string,
    expiresAt: Date,
    userId?: string,
  ) {
    return this.prisma.otp.create({
      data: {
        email,
        otp,
        purpose,
        expiresAt,
        userId,
      },
    });
  }

  async findValidOtp(email: string, otp: string, purpose: string) {
    return this.prisma.otp.findFirst({
      where: {
        email,
        otp,
        purpose,
        isUsed: false,
        expiresAt: {
          gte: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markOtpAsUsed(id: string) {
    return this.prisma.otp.update({
      where: { id },
      data: { isUsed: true },
    });
  }

  async deleteUserOtps(email: string, purpose: string) {
    return this.prisma.otp.deleteMany({
      where: {
        email,
        purpose,
        isUsed: true,
      },
    });
  }

  async deleteExpiredOtps() {
    return this.prisma.otp.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          {
            isUsed: true,
            createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          },
        ],
      },
    });
  }

  // ✅ Count OTPs created by a user in the last X minutes (for rate limiting)
    async countUserOtpsInTimeframe(userId: string, minutes: number) {
        return this.prisma.otp.count({
            where: {
                userId,
                createdAt: {
                    gte: new Date(Date.now() - minutes * 60 * 1000),
                },
            },
        });
    }

  // ==================== SESSION OPERATIONS ====================

  async createSession(data: any) {
    return this.prisma.session.create({ data });
  }

  async findSessionById(id: string) {
    return this.prisma.session.findUnique({
      where: { id },
    });
  }

  async findSessionByRefreshToken(refreshToken: string) {
    return this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: { include: { role: true } } },
    });
  }

  async updateSession(id: string, data: any) {
    return this.prisma.session.update({
      where: { id },
      data,
    });
  }

  async revokeSession(id: string) {
    return this.prisma.session.update({
      where: { id },
      data: { status: SessionStatus.REVOKED },
    });
  }

  async revokeAllUserSessions(userId: string) {
    return this.prisma.session.updateMany({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
      },
      data: { status: SessionStatus.REVOKED },
    });
  }

  async countActiveSessions(userId: string) {
    return this.prisma.session.count({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
        expiresAt: { gte: new Date() },
      },
    });
  }

  async findOldestSession(userId: string) {
    return this.prisma.session.findFirst({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
      },
      orderBy: { lastActivityAt: 'asc' },
    });
  }

  async getUserSessions(userId: string) {
    return this.prisma.session.findMany({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
        expiresAt: { gte: new Date() },
      },
      select: {
        id: true,
        deviceName: true,
        deviceType: true,
        browser: true,
        os: true,
        ipAddress: true,
        location: true,
        lastActivityAt: true,
        createdAt: true,
      },
      orderBy: { lastActivityAt: 'desc' },
    });
  }

  async deleteExpiredSessions() {
    return this.prisma.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          {
            status: SessionStatus.REVOKED,
            updatedAt: { lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          },
        ],
      },
    });
  }

  async deleteSession(id: string) {
    return this.prisma.session.delete({
      where: { id },
    });
  }

  async findRoleByName(name: string) {
  return this.prisma.role.findUnique({
    where: { name },
  });
}
}
