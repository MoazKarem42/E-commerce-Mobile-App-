import { format } from 'date-fns';

import type { AppLanguage } from '@/types/common';

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(value);
}

const LTR_ISOLATE_START = '\u2066';
const LTR_ISOLATE_END = '\u2069';

export function isolateLTR(value: string): string {
  return `${LTR_ISOLATE_START}${value}${LTR_ISOLATE_END}`;
}

export function formatCurrency(
  amount: number,
  currencyCode = 'EGP',
  language: AppLanguage = 'en',
): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const hasFraction = !Number.isInteger(absAmount);

  if (currencyCode.toUpperCase() === 'EGP') {
    const numeric = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(absAmount);
    const symbol = language === 'ar' ? 'ج.م' : 'EGP';
    const formattedNumeric = isNegative ? isolateLTR(`-${numeric}`) : numeric;
    return `${formattedNumeric} ${symbol}`;
  }

  const formatted = new Intl.NumberFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return isNegative ? isolateLTR(formatted) : formatted;
}

export function formatSignedCurrency(
  amount: number,
  currencyCode = 'EGP',
  language: AppLanguage = 'en',
): string {
  return formatCurrency(amount, currencyCode, language);
}

export function formatDiscountPercent(percent: number): string {
  const normalized = Math.max(0, Math.round(Math.abs(percent)));
  return isolateLTR(`-${normalized}%`);
}

export function formatTimestamp(date: Date | number | string, pattern = 'HH:mm:ss'): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  return format(parsed, pattern);
}
