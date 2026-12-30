export interface CategoryRef {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface SubCategoryRef {
  _id: string;
  name: string;
  slug?: string;
  category?: string;
}

export interface BrandRef {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface ProductBaseDto {
  _id: string;
  title: string;
  slug?: string;
  description: string;
  quantity: number;
  sold?: number;
  price: number;
  priceAfterDiscount?: number;
  availableColors?: string[];
  imageCover?: string;
  images?: string[];
  ratingsAverage?: number;
  ratingsQuantity?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListItemDto extends ProductBaseDto {
  category: string;
  subCategory: string;
  brand: string;
}

export interface ProductDetailDto extends ProductBaseDto {
  category: CategoryRef | string;
  subCategory: SubCategoryRef | string;
  brand: BrandRef | string;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface ReviewAuthorRef {
  _id: string;
  name: string;
}

export interface ReviewDto {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: ReviewAuthorRef | string;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductReviewsParams {
  page?: number;
  limit?: number;
}

export type ProductsErrorContext = 'list' | 'detail' | 'reviews' | 'related';

export interface ProductFiltersState {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface EffectivePrice {
  currentPrice: number;
  originalPrice?: number;
  discountPercent?: number;
}
