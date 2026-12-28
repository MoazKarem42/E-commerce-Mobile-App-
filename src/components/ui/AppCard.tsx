import React from 'react';

import type { ElevationLevel, SpacingToken } from '@/theme';

import { AppSurface, type AppSurfaceProps, type SurfaceVariant } from './AppSurface';

export type CardSurfaceVariant = 'surface' | 'elevated' | 'higher' | SurfaceVariant;

export interface AppCardProps extends Omit<AppSurfaceProps, 'variant'> {
  variant?: CardSurfaceVariant;
  padding?: SpacingToken;
  elevationLevel?: ElevationLevel;
  elevated?: boolean;
  padded?: boolean;
}

export function AppCard({
  variant = 'surface',
  padding = 'lg',
  elevationLevel = 'none',
  elevated,
  padded,
  bordered = true,
  ...rest
}: AppCardProps) {
  const mappedVariant: SurfaceVariant = elevated
    ? 'elevated'
    : variant === 'higher'
      ? 'control'
      : variant === 'surface'
        ? 'card'
        : variant;

  const resolvedPadding: SpacingToken = padded === false ? 'none' : padding;

  return (
    <AppSurface
      variant={mappedVariant}
      padding={resolvedPadding}
      bordered={bordered}
      elevationLevel={elevationLevel}
      {...rest}
    />
  );
}
