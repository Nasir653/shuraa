import { IsString, IsNotEmpty, IsUUID, IsArray, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BulkAssignPermissionsDto {
  @ApiProperty({
    description: 'User ID to assign permissions to',
    example: 'uuid-user-123',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Array of permission IDs to assign',
    example: ['uuid-perm-1', 'uuid-perm-2', 'uuid-perm-3'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  permissionIds: string[];
}
