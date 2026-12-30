import type {
  BrandRef,
  CategoryRef,
  ProductBaseDto,
  ProductDetailDto,
  ProductListItemDto,
} from './products.types';

export interface QuickViewProductMinimal {
  _id: string;
  title: string;
  imageCover?: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  quantity?: number;
  availableColors?: string[];
  brand?: BrandRef | string;
  category?: CategoryRef | string;
}

export type QuickViewProductInput =
  ProductListItemDto | ProductDetailDto | ProductBaseDto | QuickViewProductMinimal;

export interface ProductQuickViewContextValue {
  openQuickView: (product: QuickViewProductInput) => void;
  closeQuickView: () => void;
}
