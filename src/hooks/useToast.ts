import { useCallback } from 'react';

import { useAppDispatch } from '@/store/hooks';
import { dismissToast, showToast, type ToastTone } from '@/store/slices/ui-feedback.slice';

export function useToast() {
  const dispatch = useAppDispatch();

  const notify = useCallback(
    (message: string, options?: { title?: string; tone?: ToastTone; durationMs?: number }) => {
      dispatch(
        showToast({
          message,
          title: options?.title,
          tone: options?.tone ?? 'info',
          durationMs: options?.durationMs,
        }),
      );
    },
    [dispatch],
  );

  const dismiss = useCallback(
    (id?: string) => {
      dispatch(dismissToast(id));
    },
    [dispatch],
  );

  return { notify, dismiss };
}
