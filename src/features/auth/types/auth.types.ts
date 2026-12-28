export type UserRole = 'user' | 'manager' | 'admin';

export interface AuthAddress {
  _id: string;
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface AuthUser {
  _id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  profileImg: string;
  role: UserRole;
  active: boolean;
  wishList: string[];
  addresses: AuthAddress[];
  createdAt: string;
  updatedAt: string;
  resetCodeVerified?: boolean;
}

export type AuthUserWithToken = AuthUser & {
  token: string;
};

export interface AuthSessionResult {
  user: AuthUser;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  password: string;
}

export interface LoginRouteParams {
  returnTo?: string;
}

export interface OtpRouteParams {
  email?: string;
}

export interface ResetPasswordRouteParams {
  email?: string;
}

export type AuthErrorContext = 'login' | 'register' | 'forgotPassword' | 'otp' | 'resetPassword';
