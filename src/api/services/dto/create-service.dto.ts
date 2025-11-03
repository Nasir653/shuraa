// src/api/services/dto/create-service.dto.ts
import {
  IsString,
  IsBoolean,
  IsOptional,
  IsNotEmpty,
  IsUUID,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServiceDto {
  @ApiProperty({ example: 'ph:buildings' })
  @IsString()
  @IsNotEmpty()
  icon: string;

  @ApiProperty({ example: 'UAE Company Formation' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Business setup' })
  @IsString()
  @IsNotEmpty()
  subtitle: string;

  @ApiProperty({ example: 'Set up mainland & free zone companies with full compliance.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: '#uae-company-formation' })
  @IsString()
  @IsOptional()
  href?: string;

  @ApiPropertyOptional({ example: 12900 })
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsOptional()
  categoryId?: string; // ✅ Added

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
