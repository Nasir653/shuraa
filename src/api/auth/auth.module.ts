// src/api/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { PrismaService } from '../../prisma.service';
import { RequestDeviceInfo } from '../../common/helpers/deviceInfo';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRepository,
    PrismaService,
    RequestDeviceInfo
  ],
  exports: [AuthService], 
})
export class AuthModule {}
