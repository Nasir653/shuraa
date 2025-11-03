// src/api/auth/dto/request/login.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, IsOptional, Length } from 'class-validator';

export class LoginDto {
  @ApiProperty({ 
    example: 'malikaadi653@gmail.com',
    description: 'User email address'
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ 
    example: '123456',
    description: 'OTP code (omit to request OTP, include to login)',
    minLength: 6,
    maxLength: 6
  })
  @IsString()
  @IsOptional()
  @Length(6, 6, { message: 'OTP must be 6 digits' })
  otp?: string;
}
