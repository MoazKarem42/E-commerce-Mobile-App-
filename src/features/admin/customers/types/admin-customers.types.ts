import type { AuthAddress, AuthUser, UserRole } from '@/features/auth/types/auth.types';

export type { AuthAddress, AuthUser, UserRole };

export interface AdminCustomersListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface UpdateAdminCustomerInput {
  name?: string;
  email?: string;
  phone?: string;
}

export interface UpdateAdminCustomerRoleInput {
  role: UserRole;
}
