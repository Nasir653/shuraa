// src/admin/permissions/dto/assign-permissions-to-role.dto.ts
import { IsString, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionsToRoleDto {
  @ApiProperty({ example: 'role-uuid-here' })
  @IsString()
  @IsNotEmpty()
  roleId: string;

  @ApiProperty({
    example: ['permission-uuid-1', 'permission-uuid-2'],
    description: 'Array of permission IDs to assign to the role',
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  permissionIds: string[];
}
