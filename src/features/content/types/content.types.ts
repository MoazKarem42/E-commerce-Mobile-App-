export interface AboutSectionDto {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface FaqDto {
  _id: string;
  question: string;
  answer: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettingsDto {
  _id: string;
  email: string;
  phone: string;
  address: string;
  storeDays: string;
  workingHours: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactRequestDto {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface ContactMessageDto {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactSubmitResult {
  message: string;
  data: ContactMessageDto;
}

export type LegalDocumentType = 'privacy' | 'terms';

export interface LegalSectionItem {
  key: string;
  title: string;
  body: string;
}
