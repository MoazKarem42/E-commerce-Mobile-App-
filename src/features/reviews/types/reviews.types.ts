export interface ReviewUserDto {
  _id: string;
  name: string;
}

export interface ReviewDto {
  _id: string;
  review: string;
  rating: number;
  user: ReviewUserDto | string;
  product: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReviewPayload {
  review: string;
  rating: number;
  product: string;
}

export interface UpdateReviewPayload {
  review?: string;
  rating?: number;
}

export interface ProductReviewsParams {
  page?: number;
  limit?: number;
}

export type ReviewsErrorContext = 'list' | 'create' | 'update' | 'delete';
