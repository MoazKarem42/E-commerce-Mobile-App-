export type {
  OrderCartItemDto,
  OrderCartItemDto as OrderItemDto,
  OrderDto,
  OrderProductSummaryDto,
  OrderShippingAddressDto,
} from '@/features/checkout/types/checkout.types';

export type OrderStatus = 'pending' | 'delivered' | 'cancelled';

export interface MyOrdersQueryParams {
  page?: number;
  limit?: number;
}

export interface MappedOrdersError {
  message: string;
  isNotFound: boolean;
  isAlreadyCancelled: boolean;
  isDelivered: boolean;
}
