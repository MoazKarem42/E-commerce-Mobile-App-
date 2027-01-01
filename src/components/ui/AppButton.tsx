import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText, type TextColorToken } from './AppText';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function AppButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  startIcon,
  endIcon,
  leftIcon,
  accessibilityLabel,
  accessibilityState,
  onPressIn,
  onPressOut,
  style,
  ...rest
}: AppButtonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const scale = useSharedValue(1);

  const isDisabled = disabled || loading;
  const resolvedVariant = variant;
  const resolvedStartIcon = startIcon ?? leftIcon;

  const height =
    size === 'sm'
      ? theme.sizing.buttonHeight.sm
      : size === 'lg'
        ? theme.sizing.buttonHeight.lg
        : theme.sizing.buttonHeight.md;

  const hitSlop = size === 'sm' ? { top: 2, right: 0, bottom: 2, left: 0 } : undefined;

  const backgroundColor =
    resolvedVariant === 'primary'
      ? theme.colors.accent
      : resolvedVariant === 'danger'
        ? theme.colors.errorSolid
        : resolvedVariant === 'secondary'
          ? theme.colors.surfaceControl
          : resolvedVariant === 'outline'
            ? theme.colors.surfaceCard
            : resolvedVariant === 'destructive'
              ? theme.colors.errorSoft
              : theme.colors.transparent;

  const pressedBackgroundColor =
    resolvedVariant === 'primary'
      ? theme.colors.accentPressed
      : resolvedVariant === 'danger'
        ? theme.colors.errorSolid
        : resolvedVariant === 'secondary'
          ? theme.colors.surfaceElevated
          : resolvedVariant === 'outline'
            ? theme.colors.surfaceControl
            : resolvedVariant === 'destructive'
              ? theme.colors.errorSoft
              : theme.colors.accentSoft;

  const hasBorder =
    resolvedVariant === 'secondary' ||
    resolvedVariant === 'outline' ||
    resolvedVariant === 'destructive';

  const borderColor =
    resolvedVariant === 'destructive'
      ? theme.colors.errorBorder
      : hasBorder
        ? theme.colors.border
        : theme.colors.transparent;

  const textColor: TextColorToken =
    resolvedVariant === 'primary' || resolvedVariant === 'danger'
      ? 'accentForeground'
      : resolvedVariant === 'destructive'
        ? 'errorForeground'
        : resolvedVariant === 'ghost'
          ? 'accentText'
          : 'textPrimary';

  const spinnerColor =
    resolvedVariant === 'primary' || resolvedVariant === 'danger'
      ? theme.colors.accentForeground
      : resolvedVariant === 'destructive'
        ? theme.colors.errorForeground
        : resolvedVariant === 'ghost'
          ? theme.colors.accentText
          : theme.colors.textPrimary;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      if (!isDisabled) {
        scale.set(withSpring(theme.motion.scales.press, theme.motion.springs.snappy));
      }
      onPressIn?.(event);
    },
    [isDisabled, onPressIn, scale, theme.motion.scales.press, theme.motion.springs.snappy],
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      scale.set(withSpring(1, theme.motion.springs.snappy));
      onPressOut?.(event);
    },
    [onPressOut, scale, theme.motion.springs.snappy],
  );

  return (
    <Animated.View style={[fullWidth && styles.fullWidth, animatedStyle, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading, ...accessibilityState }}
        disabled={isDisabled}
        hitSlop={hitSlop}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.base,
          {
            minHeight: height,
            flexDirection: rowDirection,
            backgroundColor: pressed && !isDisabled ? pressedBackgroundColor : backgroundColor,
            borderColor,
            borderWidth: hasBorder ? theme.sizing.borderWidth : 0,
            borderRadius: theme.radius.button,
            paddingHorizontal: size === 'sm' ? theme.spacing.md : theme.spacing.lg,
            gap: theme.spacing.sm,
            opacity: isDisabled ? 0.5 : pressed && resolvedVariant === 'danger' ? 0.85 : 1,
          },
          fullWidth && styles.fullWidth,
        ]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator size="small" color={spinnerColor} />
        ) : (
          <>
            {resolvedStartIcon}
            <AppText
              variant={size === 'sm' ? 'label' : 'button'}
              color={textColor}
              align="center"
              numberOfLines={1}
            >
              {label}
            </AppText>
            {endIcon}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
});
