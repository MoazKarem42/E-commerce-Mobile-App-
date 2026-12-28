import { ImageOff, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { RadiusToken, sizing } from '@/theme';

export type PlaceholderIconSize = keyof typeof sizing.iconSize;

export interface ImagePlaceholderProps {
  icon?: LucideIcon;
  iconSize?: PlaceholderIconSize | number;
  radius?: RadiusToken;
  aspectRatio?: number;
  width?: ViewStyle['width'];
  height?: ViewStyle['height'];
  style?: StyleProp<ViewStyle>;
}

export function ImagePlaceholder({
  icon: Icon = ImageOff,
  iconSize = 'xl',
  radius = 'md',
  aspectRatio,
  width,
  height,
  style,
}: ImagePlaceholderProps) {
  const { theme } = useAppTheme();
  const resolvedSize = typeof iconSize === 'number' ? iconSize : theme.sizing.iconSize[iconSize];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceControl,
          borderRadius: theme.radius[radius],
          ...(aspectRatio !== undefined ? { aspectRatio } : {}),
          ...(width !== undefined ? { width } : {}),
          ...(height !== undefined ? { height } : {}),
        },
        style,
      ]}
    >
      <Icon size={resolvedSize} color={theme.colors.textMuted} strokeWidth={1.6} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
