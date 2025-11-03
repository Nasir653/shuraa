// src/api/auth/auth.controller.ts
import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  Param,
  Delete,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/request/login.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { IpHelper } from '../../common/helpers/ip.helper';
import { RequestDeviceInfo } from '../../common/helpers/deviceInfo';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly requestDeviceInfo: RequestDeviceInfo,
  ) {}



  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Unified login - Send OTP or Verify OTP',
    description:
      'Step 1: Send email only to receive OTP. Step 2: Send email + OTP to login.',
  })
  @ApiResponse({ status: 200, description: 'OTP sent or Login successful' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 401, description: 'Invalid OTP' })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto, @Req() req: Request): Promise<any> {
    // Step 1: If no OTP provided, send OTP
    if (!loginDto.otp) {
      return this.authService.sendLoginOtp(loginDto.email);
    }

    // Step 2: If OTP provided, verify and login
    const ipAddress = IpHelper.getClientIp(req);
    const deviceInfo = this.requestDeviceInfo.extractDeviceInfo(req);
    const location = this.requestDeviceInfo.getLocationFromIp(ipAddress);

    return this.authService.verifyOtpAndLogin(
      loginDto.email,
      loginDto.otp,
      ipAddress,
      location,
      deviceInfo,
    );
  }

  // ==================== REFRESH TOKEN ====================

  @Public()
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  // ==================== USER PROFILE ====================

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMe(@CurrentUser() user: any) {
    return {
      success: true,
      data: user,
    };
  }

  // ==================== SESSION MANAGEMENT ====================

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all active sessions' })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved successfully',
  })
  async getSessions(@CurrentUser('userId') userId: string) {
    const sessions = await this.authService.getUserSessions(userId);
    return {
      success: true,
      data: sessions,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout from current session' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(@Body('sessionId') sessionId: string) {
    return this.authService.logout(sessionId);
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout from all devices' })
  @ApiResponse({ status: 200, description: 'Logged out from all devices' })
  async logoutAll(@CurrentUser('userId') userId: string) {
    return this.authService.logoutAll(userId);
  }

  @Delete('sessions/:sessionId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke specific session' })
  @ApiResponse({ status: 200, description: 'Session revoked successfully' })
  async revokeSession(@Param('sessionId') sessionId: string) {
    return this.authService.logout(sessionId);
  }
}
