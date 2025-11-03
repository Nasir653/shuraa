// src/common/utils/device-info.util.ts
import {UAParser} from 'ua-parser-js';

export class DeviceInfoUtil {
  static parseUserAgent(userAgent: string) {
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    return {
      browser: `${result.browser.name} ${result.browser.version}`,
      os: `${result.os.name} ${result.os.version}`,
      device: result.device.type || 'desktop',
      deviceVendor: result.device.vendor,
      deviceModel: result.device.model,
    };
  }

  static getDeviceName(userAgent: string): string {
    const info = this.parseUserAgent(userAgent);
    
    if (info.deviceVendor && info.deviceModel) {
      return `${info.deviceVendor} ${info.deviceModel}`;
    }
    
    return `${info.os} ${info.device}`;
  }
}

// 📌 WHERE TO USE:
// Parse device information from user agent
// const deviceInfo = DeviceInfoUtil.parseUserAgent(req.headers['user-agent']);
