import { useMutation } from '@tanstack/react-query';

import { contentService } from '../services';
import type { ContactRequestDto, ContactSubmitResult } from '../types';

export function useContactMutation() {
  return useMutation<ContactSubmitResult, Error, ContactRequestDto>({
    mutationFn: (payload) => contentService.submitContactMessage(payload),
  });
}
