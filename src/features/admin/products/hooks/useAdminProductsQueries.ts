import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { brandsService, type BrandDto } from '@/features/brands';
import { categoriesService, type CategoryDto, type SubCategoryDto } from '@/features/categories';
import {
  normalizeProductListParams,
  type ProductDetailDto,
  type ProductListItemDto,
} from '@/features/products';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';
import { adminProductsService } from '../services';
import type { AdminProductsListParams } from '../types';

function buildAdminProductsFilterKey(
  params?: Omit<AdminProductsListParams, 'page'>,
): Omit<AdminProductsListParams, 'page'> {
  const normalized = normalizeProductListParams({
    ...params,
    limit: params?.limit ?? ADMIN_PRODUCTS_DEFAULTS.PAGE_LIMIT,
  });
  const { page: _ignoredPage, ...filterKey } = normalized;
  return filterKey;
}

export function useAdminInfiniteProductsQuery(params?: Omit<AdminProductsListParams, 'page'>) {
  const filterKey = buildAdminProductsFilterKey(params);

  return useInfiniteQuery<
    PaginatedResponse<ProductListItemDto>,
    Error,
    InfiniteData<PaginatedResponse<ProductListItemDto>, number>,
    ReturnType<typeof queryKeys.products.infinite>,
    number
  >({
    queryKey: queryKeys.products.infinite(filterKey as Record<string, unknown>),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminProductsService.list({
        ...filterKey,
        page: pageParam,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: ADMIN_PRODUCTS_DEFAULTS.STALE_TIME_LIST_MS,
    gcTime: ADMIN_PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}

export function useAdminProductDetailQuery(productId: string | undefined) {
  const trimmedId = productId?.trim();

  return useQuery<ProductDetailDto>({
    queryKey: queryKeys.products.detail(trimmedId ?? ''),
    queryFn: () => adminProductsService.getById(trimmedId ?? ''),
    enabled: Boolean(trimmedId),
    staleTime: ADMIN_PRODUCTS_DEFAULTS.STALE_TIME_DETAIL_MS,
    gcTime: ADMIN_PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}

export function useAdminCategoryLookupQuery() {
  const params = { page: DEFAULT_PAGE_NUMBER, limit: ADMIN_PRODUCTS_DEFAULTS.LOOKUP_LIMIT };

  return useQuery<PaginatedResponse<CategoryDto>>({
    queryKey: queryKeys.categories.list(params),
    queryFn: () => categoriesService.getCategories(params),
    staleTime: ADMIN_PRODUCTS_DEFAULTS.STALE_TIME_LOOKUP_MS,
    gcTime: ADMIN_PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}

export function useAdminSubCategoryLookupQuery(categoryId: string | undefined) {
  const trimmedCategoryId = categoryId?.trim();
  const params = {
    page: DEFAULT_PAGE_NUMBER,
    limit: ADMIN_PRODUCTS_DEFAULTS.LOOKUP_LIMIT,
    ...(trimmedCategoryId ? { category: trimmedCategoryId } : {}),
  };

  return useQuery<PaginatedResponse<SubCategoryDto>>({
    queryKey: queryKeys.subCategories.list(params),
    queryFn: () => categoriesService.getSubCategories(params),
    enabled: Boolean(trimmedCategoryId),
    staleTime: ADMIN_PRODUCTS_DEFAULTS.STALE_TIME_LOOKUP_MS,
    gcTime: ADMIN_PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}

export function useAdminBrandLookupQuery() {
  const params = { page: DEFAULT_PAGE_NUMBER, limit: ADMIN_PRODUCTS_DEFAULTS.LOOKUP_LIMIT };

  return useQuery<PaginatedResponse<BrandDto>>({
    queryKey: queryKeys.brands.list(params),
    queryFn: () => brandsService.getBrands(params),
    staleTime: ADMIN_PRODUCTS_DEFAULTS.STALE_TIME_LOOKUP_MS,
    gcTime: ADMIN_PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
