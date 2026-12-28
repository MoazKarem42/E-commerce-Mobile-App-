import { Image, type ImageProps, type ImageSource } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';
import React, { useState } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { RadiusToken, sizing } from '@/theme';

import { ImagePlaceholder } from './ImagePlaceholder';

export interface AppImageProps extends ImageProps {
  transitionMs?: number;
  radius?: RadiusToken;
  aspectRatio?: number;
  fallbackIcon?: LucideIcon;
  fallbackIconSize?: keyof typeof sizing.iconSize | number;
  fallbackStyle?: StyleProp<ViewStyle>;
}

function getSourceKey(source: ImageProps['source']): string | null {
  if (source === null || source === undefined) {
    return null;
  }
  if (typeof source === 'number') {
    return `asset:${source}`;
  }
  if (typeof source === 'string') {
    const trimmed = source.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (Array.isArray(source)) {
    const first = source[0] as ImageSource | undefined;
    const uri = first?.uri?.trim();
    return uri && uri.length > 0 ? uri : null;
  }
  if ('uri' in source) {
    const uri = source.uri?.trim();
    return uri && uri.length > 0 ? uri : null;
  }
  return 'source';
}

export function AppImage({
  source,
  transitionMs = 200,
  contentFit = 'cover',
  radius,
  aspectRatio,
  fallbackIcon,
  fallbackIconSize,
  fallbackStyle,
  style,
  onError,
  ...rest
}: AppImageProps) {
  const { theme } = useAppTheme();
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const sourceKey = getSourceKey(source);
  const shouldShowFallback = sourceKey === null || failedKey === sourceKey;

  if (shouldShowFallback) {
    return (
      <ImagePlaceholder
        icon={fallbackIcon}
        iconSize={fallbackIconSize}
        radius={radius}
        aspectRatio={aspectRatio}
        style={[style as StyleProp<ViewStyle>, fallbackStyle]}
      />
    );
  }

  return (
    <Image
      source={source}
      transition={transitionMs}
      contentFit={contentFit}
      cachePolicy="memory-disk"
      onError={(event) => {
        setFailedKey(sourceKey);
        onError?.(event);
      }}
      style={[
        {
          backgroundColor: theme.colors.surfaceControl,
          ...(radius ? { borderRadius: theme.radius[radius] } : {}),
          ...(aspectRatio !== undefined ? { aspectRatio } : {}),
        },
        style,
      ]}
      {...rest}
    />
  );
}
