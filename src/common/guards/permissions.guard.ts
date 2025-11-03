// src/common/guards/permissions.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );


    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roleId) {
      throw new ForbiddenException('User not authenticated or role not found');
    }

    // Get permissions ONLY from user's role
    const rolePermissions = await this.getRolePermissions(user.roleId);

    // Check if role has ALL required permissions
    const hasAllPermissions = requiredPermissions.every(permission =>
      rolePermissions.includes(permission)
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Access denied. Your role does not have the required permission(s): ${requiredPermissions.join(', ')}`
      );
    }

    return true;
  }


  private async getRolePermissions(roleId: string): Promise<string[]> {
    const role = await this.prisma.role.findUnique({
      where: {
        id: roleId,
        deletedAt: null,
      },
      include: {
        rolePermissions: {
          include: {
            permission: {
              select: {
                name: true,
                deletedAt: true,
              },
            },
          },
        },
      },
    });

    if (!role) {
      return [];
    }

    // Return only non-deleted permissions
    return role.rolePermissions
      .filter(rp => rp.permission && !rp.permission.deletedAt)
      .map(rp => rp.permission.name);
  }
}
