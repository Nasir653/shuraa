// src/common/guards/admin.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // This comes from JwtStrategy's validate() method

    // Check if user exists (JWT should have already verified this)
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Check if user has admin role
    // Adjust this based on your role structure
    const isAdmin = user.role?.name === 'ADMIN' || user.role?.code === 'ADMIN';

    if (!isAdmin) {
      throw new ForbiddenException('Access denied. Admin role required');
    }

    return true;
  }
}
