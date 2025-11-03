// src/api/packages/dto/create-package.dto.ts
import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsArray,
  Min,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePackageDto {
  @ApiProperty({ example: 'IFZA Free Zone' })
  @IsString()
  name: string;

  @ApiProperty({ example: 12900 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 'year', enum: ['year', 'month', 'one-time'] })
  @IsString()
  @IsOptional()
  @IsIn(['year', 'month', 'one-time'])
  period?: string;

  @ApiPropertyOptional({ example: 'Best for startups and freelancers in Dubai' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: [
      'Flexible license categories',
      '100% ownership & repatriation',
      'No paid-up capital required',
    ],
  })
  @IsArray()
  @IsString({ each: true })
  features: string[];

  @ApiPropertyOptional({ example: 'Get Started Today!' })
  @IsString()
  @IsOptional()
  buttonText?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  showOnHomepage?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  mostPopular?: boolean;

  @ApiPropertyOptional({ example: 'Most Popular' })
  @IsString()
  @IsOptional()
  badge?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 0 })
  @IsNumber()
  @IsOptional()
  displayOrder?: number;
}
