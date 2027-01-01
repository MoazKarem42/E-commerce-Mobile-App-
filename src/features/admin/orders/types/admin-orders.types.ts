import type { OrderDto, OrderStatus } from '@/features/orders';

export type {
  OrderCartItemDto,
  OrderDto,
  OrderProductSummaryDto,
  OrderShippingAddressDto,
  OrderStatus,
} from '@/features/orders';

export type AdminOrderStatusFilter = 'all' | 'pending' | 'delivered' | 'cancelled';

export type AdminOrderPaymentFilter = 'all' | 'paid' | 'unpaid';

export interface AdminOrdersFilterState {
  status: AdminOrderStatusFilter;
  payment: AdminOrderPaymentFilter;
}

export interface AdminOrdersQueryParams {
  page?: number;
  limit?: number;
  isDelivered?: 'true' | 'false';
  isPaid?: 'true' | 'false';
  isCancelled?: 'true' | 'false';
}

export interface AdminOrderCustomerInfo {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  isPopulated: boolean;
}

export interface AdminOrderResolvedProduct {
  id: string;
  title?: string;
  imageCover?: string;
}

export interface AdminOrderRowViewModel {
  id: string;
  shortId: string;
  status: OrderStatus;
  isPaid: boolean;
  totalOrderPrice: number;
  itemsCount: number;
  formattedDate: string;
  customerLine: string;
  paymentMethodType: OrderDto['paymentMethodType'];
}

export interface AdminOrderDetailItemViewModel {
  id: string;
  title: string;
  imageCover?: string;
  count: number;
  color?: string;
  price: number;
}
