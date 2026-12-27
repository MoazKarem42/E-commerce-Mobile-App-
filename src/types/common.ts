export type AppLanguage = 'en' | 'ar';

export type TextDirection = 'ltr' | 'rtl';

export type ThemeMode = 'dark' | 'light';

export type Nullable<T> = T | null;

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  meta: PaginationMeta;
}
