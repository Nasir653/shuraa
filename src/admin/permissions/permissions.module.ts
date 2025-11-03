import { Module } from '@nestjs/common';
import { PermissionsController } from './permissions.controller';
import { PrismaService } from '../../prisma.service';
import { PermissionsService } from './permissions.service';
import { PermissionRepository } from './permission.repository';
import { RolesGuard } from '../../common/guards/roles.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Module({
  controllers: [PermissionsController],
  providers: [PermissionsService,PrismaService,PermissionRepository, RolesGuard,  
    JwtAuthGuard,]
})
export class PermissionsModule {}
