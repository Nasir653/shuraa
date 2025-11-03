// src/api/auth/interfaces/jwt-payload.interface.ts
export interface JwtPayload {
  sub: string; // userId
  email: string;
  roleId?: string;
  iat?: number;
  exp?: number;
}

export interface DeviceInfo {
  deviceId: string;
  deviceName: string;
  deviceType: string;
  browser: string;
  os: string;
  platform?: string;
}

export interface AuthResponse {
  success: boolean;        // ✅ Add this
  message: string;         // ✅ Add this
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role?: string;
    [key: string]: any;
  };
}
