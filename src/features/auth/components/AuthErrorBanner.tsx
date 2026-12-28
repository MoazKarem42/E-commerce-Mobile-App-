import React from 'react';

import { InlineBanner } from '@/components/feedback/InlineBanner';

export interface AuthErrorBannerProps {
  message?: string | null;
  title?: string;
  tone?: 'danger' | 'warning' | 'info';
  onDismiss?: () => void;
}

export function AuthErrorBanner({
  message,
  title,
  tone = 'danger',
  onDismiss,
}: AuthErrorBannerProps) {
  if (!message) {
    return null;
  }

  return <InlineBanner tone={tone} title={title} message={message} onDismiss={onDismiss} />;
}
