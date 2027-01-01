export type AdminOrderStatus = 'pending' | 'delivered' | 'cancelled';

export interface AdminDashboardCounts {
  productsCount: number | null;
  categoriesCount: number | null;
  subCategoriesCount: number | null;
  brandsCount: number | null;
  ordersCount: number | null;
  customersCount: number | null;
  reviewsCount: number | null;
  blogsCount: number | null;
  contactsCount: number | null;
}

export interface AdminRecentOrderUser {
  _id: string;
  name?: string;
  email?: string;
}

export interface AdminRecentOrderProduct {
  _id: string;
  title?: string;
  imageCover?: string;
}

export interface AdminRecentOrderCartItem {
  _id: string;
  product: string | AdminRecentOrderProduct;
  count: number;
  color?: string;
  price: number;
}

export interface AdminRecentOrderDto {
  _id: string;
  user?: string | AdminRecentOrderUser | null;
  cartItems: AdminRecentOrderCartItem[];
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card';
  isPaid: boolean;
  isDelivered: boolean;
  isCancelled: boolean;
  createdAt: string;
}

export interface AdminRecentOrderViewModel {
  id: string;
  shortId: string;
  customerLabel: string;
  formattedDate: string;
  itemsCount: number;
  totalOrderPrice: number;
  status: AdminOrderStatus;
  isPaid: boolean;
}
