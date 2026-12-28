export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forget-password',
  VERIFY_OTP: '/auth/verify-otp',
  RESET_PASSWORD: '/auth/reset-password',
  CURRENT_USER: '/users/me',
} as const;

export const AUTH_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 20,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 20,
  OTP_LENGTH: 6,
  OTP_EXPIRY_SECONDS: 600,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EGYPTIAN_PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const OTP_REGEX = /^\d{6}$/;
