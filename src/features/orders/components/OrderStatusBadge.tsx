import React from 'react';
import { useTranslation } from 'react-i18next';
import type { StyleProp, ViewStyle } from 'react-native';

import { StatusBadge } from '@/components/ui/StatusBadge';

import { getOrderStatusTone } from '../hooks/order-formatters';
import type { OrderStatus } from '../types';

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  style?: StyleProp<ViewStyle>;
}

export function OrderStatusBadge({ status, style }: OrderStatusBadgeProps) {
  const { t } = useTranslation();

  return (
    <StatusBadge
      label={t(`orders.status.${status}`)}
      tone={getOrderStatusTone(status)}
      style={style}
    />
  );
}
