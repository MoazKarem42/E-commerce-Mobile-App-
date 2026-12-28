import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { AppBadge, type AppBadgeTone } from './AppBadge';

export type BadgeTone = 'accent' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}

const TONE_MAP: Record<BadgeTone, AppBadgeTone> = {
  accent: 'brandSubtle',
  success: 'success',
  warning: 'warning',
  error: 'danger',
  info: 'info',
  neutral: 'neutral',
};

export function StatusBadge({ label, tone = 'neutral', style }: StatusBadgeProps) {
  return <AppBadge label={label} tone={TONE_MAP[tone]} size="md" shape="pill" style={style} />;
}
