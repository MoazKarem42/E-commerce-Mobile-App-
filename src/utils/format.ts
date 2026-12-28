import { format } from 'date-fns';

import type { AppLanguage } from '@/types/common';

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(value);
}

export function formatCurrency(
  amount: number,
  currencyCode = 'EGP',
  language: AppLanguage = 'en',
): string {
  const hasFraction = !Number.isInteger(amount);

  if (currencyCode.toUpperCase() === 'EGP') {
    const numeric = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(amount);
    const symbol = language === 'ar' ? 'ج.م' : 'EGP';
    return `${numeric} ${symbol}`;
  }

  return new Intl.NumberFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDiscountPercent(percent: number): string {
  const normalized = Math.max(0, Math.round(Math.abs(percent)));
  return `-${normalized}%`;
}

export function formatTimestamp(date: Date | number | string, pattern = 'HH:mm:ss'): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  return format(parsed, pattern);
}
