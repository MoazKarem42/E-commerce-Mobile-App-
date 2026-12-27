import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText, type TextColorToken } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
}

export function AppButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  style,
  ...rest
}: AppButtonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const isDisabled = disabled || loading;

  const height =
    size === 'sm'
      ? theme.dimensions.buttonHeightSm
      : size === 'lg'
        ? theme.dimensions.buttonHeightLg
        : theme.dimensions.buttonHeightMd;

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.accent
      : variant === 'secondary'
        ? theme.colors.surfaceHigher
        : variant === 'danger'
          ? theme.colors.errorSoft
          : theme.colors.transparent;

  const borderColor =
    variant === 'outline'
      ? theme.colors.border
      : variant === 'danger'
        ? theme.colors.error
        : theme.colors.transparent;

  const textColor: TextColorToken =
    variant === 'primary'
      ? 'accentForeground'
      : variant === 'danger'
        ? 'error'
        : variant === 'ghost'
          ? 'accent'
          : 'textPrimary';

  const spinnerColor =
    variant === 'primary'
      ? theme.colors.accentForeground
      : variant === 'danger'
        ? theme.colors.error
        : theme.colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      hitSlop={theme.dimensions.hitSlop}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: height,
          flexDirection: rowDirection,
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' || variant === 'danger' ? 1 : 0,
          borderRadius: theme.radius.md,
          paddingHorizontal: size === 'sm' ? theme.spacing.md : theme.spacing.lg,
          gap: theme.spacing.sm,
          opacity: isDisabled ? 0.5 : pressed ? 0.84 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {leftIcon}
          <AppText
            variant={size === 'sm' ? 'caption' : 'label'}
            color={textColor}
            align="center"
            numberOfLines={1}
          >
            {label}
          </AppText>
        </>
      )}
    </Pressable>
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
