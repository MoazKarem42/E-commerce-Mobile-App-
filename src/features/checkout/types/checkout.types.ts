export interface CheckoutAddressDto {
  _id: string;
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export type CheckoutPaymentMethod = 'cash' | 'card';

export interface OrderProductSummaryDto {
  _id: string;
  title: string;
  imageCover?: string;
}

export interface OrderCartItemDto {
  _id: string;
  product: string | OrderProductSummaryDto;
  count: number;
  color?: string;
  price: number;
}

export interface OrderShippingAddressDto {
  details: string;
  phone: string;
  city: string;
  postalCode: string;
}

export interface OrderDto {
  _id: string;
  user: string | { _id: string; name?: string; email?: string; phone?: string };
  cartItems: OrderCartItemDto[];
  shippingAddress: OrderShippingAddressDto;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card';
  isPaid: boolean;
  paidAt?: string;
  isCancelled: boolean;
  cancelledAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  address_id: string;
}

export interface PaymobInitResponse {
  paymentUrl: string;
}

export interface MappedCheckoutError {
  message: string;
  isStockError: boolean;
  isCartEmpty: boolean;
  isPaymobError: boolean;
  isAlreadyPaid: boolean;
}
