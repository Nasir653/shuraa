import { Injectable } from '@nestjs/common';
import { Request } from 'express';
import  {UAParser} from 'ua-parser-js';
import * as geoip from 'geoip-lite';

import { v4 as uuidv4 } from 'uuid';
import { DeviceInfoDto } from '../../api/auth/dto/request/register.dto';

@Injectable()
export class RequestDeviceInfo {
  extractDeviceInfo(req: Request): DeviceInfoDto {
    const parser = new UAParser(req.headers['user-agent']);
    const result = parser.getResult();

    const deviceInfo = new DeviceInfoDto();
    
    // Generate unique device ID from user agent and other headers
    deviceInfo.deviceId = this.generateDeviceId(req);
    
    // Set device name based on device type and model
    deviceInfo.deviceName = this.getDeviceName(result);
    
    // Set device type (mobile, tablet, desktop)
    deviceInfo.deviceType = result.device.type || 'desktop';
    
    // Set browser info
    deviceInfo.browser = `${result.browser.name || 'Unknown'} ${result.browser.version || ''}`.trim();
    
    // Set OS info
    deviceInfo.os = `${result.os.name || 'Unknown'} ${result.os.version || ''}`.trim();
    
    // Set platform (optional)
    deviceInfo.platform = result.device.vendor || undefined;

    return deviceInfo;
  }

  getLocationFromIp(ipAddress: string): string {
    try {
      // Handle local IPs
      if (
        ipAddress === '127.0.0.1' ||
        ipAddress === '::1' ||
        ipAddress.startsWith('192.168') ||
        ipAddress.startsWith('10.') ||
        ipAddress.startsWith('172.')
      ) {
        return 'Local';
      }

      const geo = geoip.lookup(ipAddress);

      if (geo) {
        const parts = [geo.city, geo.region, geo.country].filter(Boolean);
        return parts.join(', ') || 'Unknown';
      }

      return 'Unknown';
    } catch (error) {
      console.error('Location detection failed:', error);
      return 'Unknown';
    }
  }

  /**
   * Generates a unique device ID based on user agent and headers
   */
  private generateDeviceId(req: Request): string {
    const userAgent = req.headers['user-agent'] || '';
    const acceptLanguage = req.headers['accept-language'] || '';
    const acceptEncoding = req.headers['accept-encoding'] || '';
    
    // Create a simple hash-based device ID
    const fingerprint = `${userAgent}-${acceptLanguage}-${acceptEncoding}`;
    return Buffer.from(fingerprint).toString('base64').substring(0, 32);
  }

  /**
   * Gets a human-readable device name
   */
  private getDeviceName(result: UAParser.IResult): string {
    const { device, os, browser } = result;
    
    if (device.vendor && device.model) {
      return `${device.vendor} ${device.model}`;
    }
    
    if (device.type === 'mobile') {
      return `${os.name || 'Unknown'} Mobile`;
    }
    
    if (device.type === 'tablet') {
      return `${os.name || 'Unknown'} Tablet`;
    }
    
    return `${browser.name || 'Unknown'} on ${os.name || 'Unknown'}`;
  }
}
