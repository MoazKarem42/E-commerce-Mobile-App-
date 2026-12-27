import { format } from 'date-fns';

import type { AppLanguage } from '@/types/common';

export function formatCurrency(
  amount: number,
  currencyCode = 'USD',
  language: AppLanguage = 'en',
): string {
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatTimestamp(date: Date | number | string, pattern = 'HH:mm:ss'): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  return format(parsed, pattern);
}
