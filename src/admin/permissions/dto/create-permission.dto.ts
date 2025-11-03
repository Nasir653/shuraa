import { IsString, IsNotEmpty, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Permission name (format: module.action)',
    example: 'user.create',
    pattern: '^[a-z]+\\.[a-z]+$',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z]+\.[a-z]+$/, {
    message: 'Permission name must be in format: module.action (e.g., user.create)',
  })
  name: string;

  @ApiProperty({
    description: 'Permission description',
    example: 'Allows user to create new users',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}
