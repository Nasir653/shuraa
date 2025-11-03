// src/admin/permissions/dto/remove-permission-from-role.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RemovePermissionFromRoleDto {
  @ApiProperty({ example: 'role-uuid-here' })
  @IsString()
  @IsNotEmpty()
  roleId: string;

  @ApiProperty({ example: 'permission-uuid-here' })
  @IsString()
  @IsNotEmpty()
  permissionId: string;
}
