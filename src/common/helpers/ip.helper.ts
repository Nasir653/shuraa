// src/common/helpers/ip.helper.ts
import { Request } from 'express';

export class IpHelper {
  /**
   * Extract client IP address from request
   */
  static getClientIp(req: Request): string {
    // Check X-Forwarded-For header (from proxies/load balancers)
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      const ips = (forwarded as string).split(',');
      return ips[0].trim();
    }

    // Check X-Real-IP header (from Nginx)
    const realIp = req.headers['x-real-ip'];
    if (realIp) {
      return realIp as string;
    }

    // Fallback to connection remote address
    return (
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.ip ||
      'Unknown'
    );
  }

  /**
   * Check if IP is local/private
   */
  static isLocalIp(ip: string): boolean {
    if (!ip || ip === 'Unknown') {
      return false;
    }

    return (
      ip === '::1' ||
      ip === '127.0.0.1' ||
      ip.startsWith('192.168.') ||
      ip.startsWith('10.') ||
      ip.startsWith('172.16.')
    );
  }
}
