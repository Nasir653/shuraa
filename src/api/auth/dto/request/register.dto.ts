// src/api/auth/dto/request/register.dto.ts
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DeviceInfoDto {
  @ApiProperty({
    description: 'Unique device identifier',
    example: 'abc123-xyz789',
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiProperty({
    description: 'Device name/model',
    example: 'iPhone 13 Pro',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Device type',
    example: 'mobile',
    enum: ['mobile', 'tablet', 'desktop'],
  })
  @IsString()
  @IsNotEmpty()
  deviceType: string;

  @ApiProperty({
    description: 'Browser name and version',
    example: 'Chrome 118.0',
  })
  @IsString()
  @IsNotEmpty()
  browser: string;

  @ApiProperty({
    description: 'Operating system',
    example: 'iOS 17.0',
  })
  @IsString()
  @IsNotEmpty()
  os: string;

  @ApiPropertyOptional({
    description: 'Device platform/vendor',
    example: 'Apple',
  })
  @IsOptional()
  @IsString()
  platform?: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Password123!', minLength: 6 })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ example: '+971501234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '+971' })
  @IsOptional()
  @IsString()
  phoneCountryCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  emiratesId?: string;


  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fcmToken?: string;
}