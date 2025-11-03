// src/common/guards/throttle.guard.ts
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // Track by IP address
    return req.ip;
  }
}

// 📌 WHERE TO USE:
// Rate limiting on sensitive routes
// Example:
// @UseGuards(CustomThrottlerGuard)
// @Post('auth/login')
// login() { ... }
