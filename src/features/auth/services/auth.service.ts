import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { AUTH_ENDPOINTS } from '../constants';
import type {
  AuthSessionResult,
  AuthUser,
  AuthUserWithToken,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from '../types';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toSessionResult({ token, ...user }: AuthUserWithToken): AuthSessionResult {
  return { user, token };
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthSessionResult> {
    const response = await axiosInstance.post<ApiSuccessResponse<AuthUserWithToken>>(
      AUTH_ENDPOINTS.LOGIN,
      {
        email: normalizeEmail(payload.email),
        password: payload.password,
      },
    );
    return toSessionResult(response.data.data);
  },

  async register(payload: RegisterRequest): Promise<AuthSessionResult> {
    const response = await axiosInstance.post<ApiSuccessResponse<AuthUserWithToken>>(
      AUTH_ENDPOINTS.REGISTER,
      {
        name: payload.name.trim(),
        email: normalizeEmail(payload.email),
        phone: payload.phone.trim(),
        password: payload.password,
      },
    );
    return toSessionResult(response.data.data);
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<ApiMessageData> {
    const response = await axiosInstance.post<ApiSuccessResponse<ApiMessageData>>(
      AUTH_ENDPOINTS.FORGOT_PASSWORD,
      {
        email: normalizeEmail(payload.email),
      },
    );
    return response.data.data;
  },

  async verifyOtp(payload: VerifyOtpRequest): Promise<ApiMessageData> {
    const response = await axiosInstance.post<ApiSuccessResponse<ApiMessageData>>(
      AUTH_ENDPOINTS.VERIFY_OTP,
      {
        email: normalizeEmail(payload.email),
        otp: payload.otp.trim(),
      },
    );
    return response.data.data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ApiMessageData> {
    const response = await axiosInstance.post<ApiSuccessResponse<ApiMessageData>>(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      {
        email: normalizeEmail(payload.email),
        password: payload.password,
      },
    );
    return response.data.data;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await axiosInstance.get<ApiSuccessResponse<AuthUser>>(
      AUTH_ENDPOINTS.CURRENT_USER,
    );
    return response.data.data;
  },
};
