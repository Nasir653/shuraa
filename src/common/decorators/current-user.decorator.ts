// src/common/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    return data ? user?.[data] : user;
  },
);

// 📌 WHERE TO USE:
// Get current authenticated user in controllers
// Example:
// @Get('profile')
// @UseGuards(JwtAuthGuard)
// getProfile(@CurrentUser() user) { return user; }
//
// // Or get specific field:
// getProfile(@CurrentUser('userId') userId: string) { ... }
