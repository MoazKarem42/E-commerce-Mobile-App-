import React from 'react';
import { ActivityIndicator, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export type LoadingIndicatorSize = 'sm' | 'md' | 'lg';
export type LoadingIndicatorTone = 'accent' | 'inverse' | 'muted';

export interface LoadingIndicatorProps {
  size?: LoadingIndicatorSize;
  tone?: LoadingIndicatorTone;
  label?: string;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingIndicator({
  size = 'md',
  tone = 'accent',
  label,
  fullScreen = false,
  style,
}: LoadingIndicatorProps) {
  const { theme } = useAppTheme();

  const spinnerColor =
    tone === 'inverse'
      ? theme.colors.textInverse
      : tone === 'muted'
        ? theme.colors.textMuted
        : theme.colors.accentBrand;

  const nativeSize: 'small' | 'large' = size === 'sm' ? 'small' : 'large';

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        {
          gap: size === 'sm' ? theme.spacing.xs : theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={size === 'lg' ? styles.lgScale : undefined}>
        <ActivityIndicator size={nativeSize} color={spinnerColor} />
      </View>
      {label ? (
        <AppText
          variant={size === 'sm' ? 'caption' : 'bodySmall'}
          color={tone === 'inverse' ? 'textInverse' : 'textSecondary'}
          align="center"
        >
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreen: {
    flex: 1,
    width: '100%',
  },
  lgScale: {
    transform: [{ scale: 1.2 }],
  },
});
