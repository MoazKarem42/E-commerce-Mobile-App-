export type { ReviewDto, ReviewUserDto } from '@/features/reviews/types/reviews.types';

export interface AdminReviewsListParams {
  page?: number;
  limit?: number;
  product?: string;
}

export interface DeleteAdminReviewVariables {
  reviewId: string;
  productId?: string;
}
