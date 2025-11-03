// src/common/constants/error-messages.constants.ts
export const ErrorMessages = {
  // Auth
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  PHONE_ALREADY_EXISTS: 'Phone number already registered',
  INVALID_OTP: 'Invalid or expired OTP',
  OTP_EXPIRED: 'OTP has expired',
  SESSION_EXPIRED: 'Session expired. Please login again',
  INVALID_TOKEN: 'Invalid or expired token',
  TOKEN_EXPIRED: 'Token has expired',
  ACCOUNT_SUSPENDED: 'Your account has been suspended',
  ACCOUNT_LOCKED: 'Your account is locked',
  ACCOUNT_INACTIVE: 'Your account is inactive',

  // Validation
  VALIDATION_ERROR: 'Validation error',
  INVALID_UUID: 'Invalid UUID format',
  INVALID_EMAIL: 'Invalid email format',
  INVALID_PHONE: 'Invalid phone number',
  REQUIRED_FIELD: 'This field is required',

  // Authorization
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'You do not have permission to access this resource',
  ADMIN_ONLY: 'Admin access required',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',

  // General
  INTERNAL_ERROR: 'Internal server error',
  NOT_FOUND: 'Resource not found',
  BAD_REQUEST: 'Bad request',
  TIMEOUT: 'Request timeout',
  TOO_MANY_REQUESTS: 'Too many requests. Please try again later',
};
