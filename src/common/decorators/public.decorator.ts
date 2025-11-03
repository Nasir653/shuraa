// src/common/decorators/public.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// 📌 WHERE TO USE:
// Mark routes as public (no authentication required)
// Example:
// @Public()
// @Post('auth/login')
// login(@Body() loginDto) { ... }
