import { ApiProperty } from '@nestjs/swagger';

export class SessionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  deviceName: string;

  @ApiProperty()
  deviceType: string;

  @ApiProperty()
  browser: string;

  @ApiProperty()
  os: string;

  @ApiProperty()
  ipAddress: string;

  @ApiProperty()
  location: string;

  @ApiProperty()
  lastActivityAt: Date;

  @ApiProperty()
  createdAt: Date;
}