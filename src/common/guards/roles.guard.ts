// src/common/guards/roles.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    // Get required roles from @Roles() decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);



    // If no roles specified, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      console.log('No roles required, allowing access'); // DEBUG
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;



    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get user's role - check multiple possible locations
    const userRole = user.role?.name || user.role?.code || user.roleName || user.roleCode;


    if (!userRole) {
      throw new ForbiddenException('User has no role assigned');
    }

    // Check if user's role matches required roles
    const hasRequiredRole = requiredRoles.includes(userRole);



    if (!hasRequiredRole) {
      throw new ForbiddenException(
        `Access denied. Required role(s): ${requiredRoles.join(', ')}. Your role: ${userRole}`
      );
    }

    return true;
  }
}
