// src/admin/service-categories/dto/create-service-category.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateServiceCategoryDto {
  @ApiProperty({ example: 'Business Setup' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Company formation and licensing services' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'mdi:office-building' })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional({ example: 'business-setup' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
