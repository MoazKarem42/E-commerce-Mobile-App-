import type { PickedAdminImage } from '@/features/admin/shared';
import type {
  CategoriesListParams,
  CategoryDto,
  SubCategoriesListParams,
  SubCategoryDto,
} from '@/features/categories/types';

export type { CategoriesListParams, CategoryDto, SubCategoriesListParams, SubCategoryDto };

export type AdminCategoryTab = 'category' | 'subcategory';

// Detail endpoint populates `category` as an object; list endpoint returns an ObjectId string.
export type SubCategoryCategoryRef =
  string | (Pick<CategoryDto, '_id' | 'name'> & { slug?: string });

export interface AdminSubCategoryDto extends Omit<SubCategoryDto, 'category'> {
  category: SubCategoryCategoryRef;
}

export interface CreateCategoryPayload {
  name: string;
  image?: PickedAdminImage;
}

export interface UpdateCategoryPayload {
  name?: string;
  image?: PickedAdminImage;
}

export interface CreateSubCategoryPayload {
  name: string;
  category: string;
}

export interface UpdateSubCategoryPayload {
  name?: string;
  category?: string;
}

export interface DeleteCategoryTarget {
  type: AdminCategoryTab;
  id: string;
  name: string;
}

export function resolveSubCategoryParentId(category: SubCategoryCategoryRef | undefined): string {
  if (!category) {
    return '';
  }
  return typeof category === 'string' ? category : category._id;
}

export function resolveSubCategoryParentName(
  category: SubCategoryCategoryRef | undefined,
  lookup: ReadonlyMap<string, CategoryDto>,
): string | undefined {
  if (!category) {
    return undefined;
  }
  if (typeof category !== 'string') {
    return category.name || lookup.get(category._id)?.name || category.slug;
  }
  const matched = lookup.get(category);
  return matched?.name || matched?.slug;
}
