import { IsString, IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RevokePermissionDto {
  @ApiProperty({
    description: 'User ID to revoke permission from',
    example: 'uuid-user-123',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Permission ID to revoke',
    example: 'uuid-permission-456',
  })
  @IsUUID()
  @IsNotEmpty()
  permissionId: string;
}
