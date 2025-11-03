// src/common/decorators/current-admin.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentAdmin = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // Ensure user is admin
    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role?.name)) {
      return null;
    }

    return data ? user?.[data] : user;
  },
);

// 📌 WHERE TO USE:
// Admin routes
// Example:
// @Get('admin/me')
// @UseGuards(JwtAuthGuard, AdminGuard)
// getAdminProfile(@CurrentAdmin() admin) { return admin; }
