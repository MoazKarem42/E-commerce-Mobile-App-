import type { AboutSectionDto, ContactMessageDto, FaqDto } from '@/features/content';
import type { PaginationParams } from '@/types/common';

export type { AboutSectionDto, FaqDto };

export type AdminContactStatus = 'pending' | 'in-progress' | 'resolved';

export type AdminContactStatusFilter = 'all' | AdminContactStatus;

export type AdminContactReadFilter = 'all' | 'unread' | 'read';

export interface AdminContactUserRef {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface AdminContactMessageDto extends Omit<ContactMessageDto, 'status'> {
  status: AdminContactStatus;
  reply?: string;
  user?: AdminContactUserRef | string | null;
}

export interface AdminContactsListParams extends PaginationParams {
  search?: string;
  status?: AdminContactStatus;
  isRead?: boolean;
}

export interface AdminUpdateContactPayload {
  status?: AdminContactStatus;
  isRead?: boolean;
  reply?: string;
}

export interface AdminFaqInput {
  question: string;
  answer: string;
  order?: number;
}

export interface AdminAboutSectionInput {
  title: string;
  description: string;
}

export interface AdminAboutDraft {
  localKey: string;
  _id?: string;
  title: string;
  description: string;
  isDirty: boolean;
  titleError?: string;
  descriptionError?: string;
}
