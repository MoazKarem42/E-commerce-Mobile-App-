import { Image, type ImageProps } from 'expo-image';
import React from 'react';

import { useAppTheme } from '@/hooks/useAppTheme';

export interface AppImageProps extends ImageProps {
  transitionMs?: number;
}

/**
 * Centralized image component powered by `expo-image` for memory/disk caching
 * and smooth transitions across product cards, banners, and avatars.
 */
export function AppImage({ transitionMs = 200, style, ...rest }: AppImageProps) {
  const { theme } = useAppTheme();

  return (
    <Image
      transition={transitionMs}
      cachePolicy="memory-disk"
      style={[{ backgroundColor: theme.colors.surfaceElevated }, style]}
      {...rest}
    />
  );
}
