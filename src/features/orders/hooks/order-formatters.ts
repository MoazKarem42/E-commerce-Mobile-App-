import type { TFunction } from 'i18next';

import type { AppBadgeTone } from '@/components/ui/AppBadge';
import type { BadgeTone } from '@/components/ui/StatusBadge';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import type { OrderItemDto, OrderShippingAddressDto, OrderStatus } from '../types';

export function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export function formatOrderDate(
  isoDate: string,
  language: AppLanguage,
  includeTime = false,
): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, includeTime ? 'MMM d, yyyy HH:mm' : 'MMM d, yyyy');
  }
}

export function getOrderStatusBadgeTone(status: OrderStatus): AppBadgeTone {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'danger';
    default:
      return 'warning';
  }
}

export function getOrderStatusTone(status: OrderStatus): BadgeTone {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'error';
    default:
      return 'warning';
  }
}

export function resolveOrderItemProduct(item: OrderItemDto): {
  title: string;
  imageCover?: string;
} {
  if (item.product && typeof item.product === 'object') {
    return {
      title: item.product.title,
      imageCover: item.product.imageCover,
    };
  }
  return { title: '' };
}

export function formatOrderItemMeta(item: OrderItemDto, t: TFunction): string {
  const qtyText = t('orders.qtyLabel', { count: item.count });
  const color = item.color?.trim();
  return color ? `${qtyText} · ${color}` : qtyText;
}

export function formatShippingAddressLine(address: OrderShippingAddressDto): string {
  return [address.details, address.city, address.postalCode]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ');
}
