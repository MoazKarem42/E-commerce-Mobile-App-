import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CATEGORIES_LIMITS, ADMIN_CATEGORIES_QUERY_TIMINGS } from '../constants';
import { adminCategoriesService } from '../services';
import type {
  AdminSubCategoryDto,
  CategoriesListParams,
  CategoryDto,
  SubCategoriesListParams,
} from '../types';

export interface AdminInfiniteCategoriesParams extends Omit<CategoriesListParams, 'page'> {
  enabled?: boolean;
}

export interface AdminInfiniteSubCategoriesParams extends Omit<SubCategoriesListParams, 'page'> {
  enabled?: boolean;
}

function normalizeCategoryParams(params: {
  limit: number;
  search?: string;
}): Record<string, unknown> {
  const search = params.search?.trim();
  return {
    limit: params.limit,
    ...(search ? { search } : {}),
  };
}

function normalizeSubCategoryParams(params: {
  limit: number;
  search?: string;
  category?: string;
}): Record<string, unknown> {
  const search = params.search?.trim();
  const category = params.category?.trim();
  return {
    limit: params.limit,
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
  };
}

export function useAdminInfiniteCategoriesQuery(
  params?: AdminInfiniteCategoriesParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<CategoryDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeCategoryParams({ limit, search });

  return useInfiniteQuery<
    PaginatedResponse<CategoryDto>,
    Error,
    InfiniteData<PaginatedResponse<CategoryDto>, number>,
    ReturnType<typeof queryKeys.categories.infinite>,
    number
  >({
    queryKey: queryKeys.categories.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminCategoriesService.listCategories({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    enabled: params?.enabled ?? true,
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminInfiniteSubCategoriesQuery(
  params?: AdminInfiniteSubCategoriesParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<AdminSubCategoryDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const category = params?.category?.trim() || undefined;
  const normalized = normalizeSubCategoryParams({ limit, search, category });

  return useInfiniteQuery<
    PaginatedResponse<AdminSubCategoryDto>,
    Error,
    InfiniteData<PaginatedResponse<AdminSubCategoryDto>, number>,
    ReturnType<typeof queryKeys.subCategories.infinite>,
    number
  >({
    queryKey: queryKeys.subCategories.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminCategoriesService.listSubCategories({
        page: pageParam,
        limit,
        search,
        category,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    enabled: params?.enabled ?? true,
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminCategoryDetailQuery(
  id: string | undefined,
  options?: { enabled?: boolean },
): UseQueryResult<CategoryDto, Error> {
  const safeId = id ?? '';

  return useQuery<CategoryDto, Error>({
    queryKey: queryKeys.categories.detail(safeId),
    queryFn: () => adminCategoriesService.getCategoryById(safeId),
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminSubCategoryDetailQuery(
  id: string | undefined,
  options?: { enabled?: boolean },
): UseQueryResult<AdminSubCategoryDto, Error> {
  const safeId = id ?? '';

  return useQuery<AdminSubCategoryDto, Error>({
    queryKey: queryKeys.subCategories.detail(safeId),
    queryFn: () => adminCategoriesService.getSubCategoryById(safeId),
    enabled: Boolean(id) && (options?.enabled ?? true),
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminCategoryOptionsQuery(options?: {
  enabled?: boolean;
}): UseQueryResult<PaginatedResponse<CategoryDto>, Error> {
  const params = {
    page: DEFAULT_PAGE_NUMBER,
    limit: ADMIN_CATEGORIES_LIMITS.PARENT_OPTIONS_LIMIT,
  };

  return useQuery<PaginatedResponse<CategoryDto>, Error>({
    queryKey: queryKeys.categories.list(params),
    queryFn: () => adminCategoriesService.listCategories(params),
    enabled: options?.enabled ?? true,
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}
