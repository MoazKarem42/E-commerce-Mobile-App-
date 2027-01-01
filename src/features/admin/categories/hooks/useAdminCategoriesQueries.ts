import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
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

export interface AdminCategoriesListQueryParams extends CategoriesListParams {
  enabled?: boolean;
}

export interface AdminSubCategoriesListQueryParams extends SubCategoriesListParams {
  enabled?: boolean;
}

function normalizeCategoryParams(params: {
  page: number;
  limit: number;
  search?: string;
}): Record<string, unknown> {
  const search = params.search?.trim();
  return {
    page: params.page,
    limit: params.limit,
    ...(search ? { search } : {}),
  };
}

function normalizeSubCategoryParams(params: {
  page: number;
  limit: number;
  search?: string;
  category?: string;
}): Record<string, unknown> {
  const search = params.search?.trim();
  const category = params.category?.trim();
  return {
    page: params.page,
    limit: params.limit,
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
  };
}

export function useAdminCategoriesListQuery(
  params?: AdminCategoriesListQueryParams,
): UseQueryResult<PaginatedResponse<CategoryDto>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeCategoryParams({ page, limit, search });

  return useQuery<PaginatedResponse<CategoryDto>, Error>({
    queryKey: queryKeys.categories.list(normalized),
    queryFn: () =>
      adminCategoriesService.listCategories({
        page,
        limit,
        search,
      }),
    placeholderData: keepPreviousData,
    enabled: params?.enabled ?? true,
    staleTime: ADMIN_CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminSubCategoriesListQuery(
  params?: AdminSubCategoriesListQueryParams,
): UseQueryResult<PaginatedResponse<AdminSubCategoryDto>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const category = params?.category?.trim() || undefined;
  const normalized = normalizeSubCategoryParams({ page, limit, search, category });

  return useQuery<PaginatedResponse<AdminSubCategoryDto>, Error>({
    queryKey: queryKeys.subCategories.list(normalized),
    queryFn: () =>
      adminCategoriesService.listSubCategories({
        page,
        limit,
        search,
        category,
      }),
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
