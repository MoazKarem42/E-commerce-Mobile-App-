import type { TFunction } from 'i18next';
import { z } from 'zod';

import { REVIEWS_LIMITS } from '../constants';

export const reviewFormSchema = z.object({
  rating: z
    .number()
    .min(REVIEWS_LIMITS.RATING_MIN, 'reviews.validation.ratingRequired')
    .max(REVIEWS_LIMITS.RATING_MAX, 'reviews.validation.ratingRequired'),
  review: z
    .string()
    .trim()
    .min(1, 'reviews.validation.reviewRequired')
    .min(REVIEWS_LIMITS.COMMENT_MIN, 'reviews.validation.reviewMin'),
});

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;

export function translateReviewValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'reviews.validation.ratingRequired':
    case 'reviews.validation.reviewRequired':
    case 'reviews.validation.reviewMin':
    case 'reviews.alreadyReviewed':
    case 'errors.network':
    case 'errors.timeout':
    case 'errors.unauthorized':
    case 'errors.accountDeactivated':
    case 'errors.forbidden':
    case 'errors.notFound':
    case 'errors.conflict':
    case 'errors.validation':
    case 'errors.rateLimited':
    case 'errors.server':
    case 'errors.unknown':
      return t(message);
    default:
      return message;
  }
}
