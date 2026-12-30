import { COLOR_HEX_MAP } from '../constants';
import type {
  BrandRef,
  CategoryRef,
  EffectivePrice,
  ProductBaseDto,
  ProductListParams,
  ReviewAuthorRef,
  SubCategoryRef,
} from '../types';

export function computeDiscountPercent(
  price: number,
  priceAfterDiscount?: number,
): number | undefined {
  if (
    priceAfterDiscount !== undefined &&
    priceAfterDiscount > 0 &&
    priceAfterDiscount < price &&
    price > 0
  ) {
    return Math.round(((price - priceAfterDiscount) / price) * 100);
  }
  return undefined;
}

export function getEffectivePrice(
  product: Pick<ProductBaseDto, 'price' | 'priceAfterDiscount'>,
): EffectivePrice {
  const discountPercent = computeDiscountPercent(product.price, product.priceAfterDiscount);
  if (discountPercent !== undefined && product.priceAfterDiscount !== undefined) {
    return {
      currentPrice: product.priceAfterDiscount,
      originalPrice: product.price,
      discountPercent,
    };
  }
  return { currentPrice: product.price };
}

export function normalizeProductListParams(params?: ProductListParams): ProductListParams {
  if (!params) {
    return {};
  }

  const normalized: ProductListParams = {};

  if (typeof params.page === 'number' && Number.isFinite(params.page) && params.page >= 1) {
    normalized.page = Math.floor(params.page);
  }
  if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit >= 1) {
    normalized.limit = Math.floor(params.limit);
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    normalized.search = trimmedSearch;
  }

  const trimmedCategory = params.category?.trim();
  if (trimmedCategory) {
    normalized.category = trimmedCategory;
  }

  const trimmedBrand = params.brand?.trim();
  if (trimmedBrand) {
    normalized.brand = trimmedBrand;
  }

  if (
    typeof params.minPrice === 'number' &&
    Number.isFinite(params.minPrice) &&
    params.minPrice >= 0
  ) {
    normalized.minPrice = params.minPrice;
  }

  if (
    typeof params.maxPrice === 'number' &&
    Number.isFinite(params.maxPrice) &&
    params.maxPrice >= 0
  ) {
    normalized.maxPrice = params.maxPrice;
  }

  return normalized;
}

export function resolveColorHex(colorName: string): string | undefined {
  const key = colorName.trim().toLowerCase();
  return COLOR_HEX_MAP[key];
}

export function getRefId(
  ref: CategoryRef | SubCategoryRef | BrandRef | string | undefined,
): string | undefined {
  if (!ref) {
    return undefined;
  }
  return typeof ref === 'string' ? ref : ref._id;
}

export function getRefName(
  ref: CategoryRef | SubCategoryRef | BrandRef | ReviewAuthorRef | string | undefined,
): string | undefined {
  if (!ref || typeof ref === 'string') {
    return undefined;
  }
  return ref.name;
}

export function getUniqueGalleryImages(imageCover?: string, images?: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const candidate of [imageCover, ...(images ?? [])]) {
    const trimmed = candidate?.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
    }
  }

  return result;
}
