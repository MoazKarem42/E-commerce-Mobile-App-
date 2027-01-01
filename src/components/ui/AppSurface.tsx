import React from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { ElevationLevel, RadiusToken, SpacingToken } from '@/theme';

export type SurfaceVariant = 'card' | 'elevated' | 'control' | 'flat';

export interface AppSurfaceProps extends Omit<ViewProps, 'style'> {
  variant?: SurfaceVariant;
  padding?: SpacingToken;
  radius?: RadiusToken;
  bordered?: boolean;
  selected?: boolean;
  elevationLevel?: ElevationLevel;
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export function AppSurface({
  variant = 'card',
  padding = 'lg',
  radius = 'card',
  bordered,
  selected = false,
  elevationLevel = 'none',
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  children,
  ...rest
}: AppSurfaceProps) {
  const { theme } = useAppTheme();

  const backgroundColor =
    variant === 'control'
      ? theme.colors.surfaceControl
      : variant === 'elevated'
        ? theme.colors.surfaceElevated
        : variant === 'flat'
          ? theme.colors.surface
          : theme.colors.surfaceCard;

  const shouldBorder = bordered ?? (variant === 'card' || variant === 'elevated' || selected);
  const borderColor = selected ? theme.colors.borderSelected : theme.colors.border;
  const resolvedElevation: ElevationLevel =
    elevationLevel !== 'none'
      ? elevationLevel
      : !theme.isDark && variant === 'elevated'
        ? 'sm'
        : 'none';

  const baseStyle: ViewStyle = {
    backgroundColor,
    borderRadius: theme.radius[radius],
    padding: theme.spacing[padding],
    borderWidth: shouldBorder ? theme.sizing.borderWidth : 0,
    borderColor: shouldBorder ? borderColor : theme.colors.transparent,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled, selected }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          baseStyle,
          theme.elevation[resolvedElevation],
          disabled && styles.disabled,
          pressed && !disabled && styles.pressed,
          style,
        ]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[styles.base, baseStyle, theme.elevation[resolvedElevation], style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'visible',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.9,
  },
});
