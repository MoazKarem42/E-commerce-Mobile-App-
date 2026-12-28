import type { LucideIcon } from 'lucide-react-native';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText } from './AppText';

export type IconButtonVariant = 'surface' | 'overlay' | 'ghost' | 'danger';
export type IconButtonSize = 'sm' | 'md' | 'lg';
export type IconButtonShape = 'circle' | 'rounded';

export interface IconButtonProps extends Omit<PressableProps, 'style'> {
  icon: LucideIcon;
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  shape?: IconButtonShape;
  active?: boolean;
  loading?: boolean;
  badgeText?: string;
  iconColor?: string;
  autoMirror?: boolean;
  style?: StyleProp<ViewStyle>;
}

const BUTTON_SIZE_MAP: Record<IconButtonSize, number> = {
  sm: 36,
  md: 40,
  lg: 48,
};

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  variant = 'surface',
  size = 'md',
  shape = 'circle',
  active = false,
  disabled = false,
  loading = false,
  badgeText,
  iconColor,
  autoMirror = false,
  onPressIn,
  onPressOut,
  accessibilityState,
  style,
  ...rest
}: IconButtonProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();
  const scale = useSharedValue(1);

  const isDisabled = disabled || loading;
  const dimension = BUTTON_SIZE_MAP[size];
  const minTouchPad = Math.max(0, Math.ceil((theme.sizing.minTouchTarget - dimension) / 2));
  const hitSlop =
    minTouchPad > 0
      ? { top: minTouchPad, right: minTouchPad, bottom: minTouchPad, left: minTouchPad }
      : undefined;

  const iconSize =
    size === 'sm'
      ? theme.sizing.iconSize.sm
      : size === 'lg'
        ? theme.sizing.iconSize.xl
        : theme.sizing.iconSize.lg;

  const backgroundColor = active
    ? theme.colors.accentSoft
    : variant === 'overlay'
      ? theme.colors.overlay
      : variant === 'ghost'
        ? theme.colors.transparent
        : variant === 'danger'
          ? theme.colors.errorSoft
          : theme.colors.surfaceControl;

  const borderColor = active
    ? theme.colors.accentBrand
    : variant === 'surface'
      ? theme.colors.border
      : variant === 'danger'
        ? theme.colors.errorBorder
        : theme.colors.transparent;

  const hasBorder = active || variant === 'surface' || variant === 'danger';

  const resolvedIconColor =
    iconColor ??
    (active
      ? theme.colors.accentBrand
      : variant === 'overlay'
        ? theme.colors.textInverse
        : variant === 'danger'
          ? theme.colors.errorForeground
          : theme.colors.textPrimary);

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

  const button = (
    <Animated.View style={[animatedStyle, !badgeText && style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{
          disabled: isDisabled,
          selected: active,
          busy: loading,
          ...accessibilityState,
        }}
        disabled={isDisabled}
        hitSlop={hitSlop}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.button,
          {
            width: dimension,
            height: dimension,
            borderRadius: shape === 'circle' ? theme.radius.full : theme.radius.control,
            backgroundColor,
            borderColor,
            borderWidth: hasBorder ? theme.sizing.borderWidth : 0,
            opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          },
        ]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator size="small" color={resolvedIconColor} />
        ) : (
          <View style={autoMirror ? iconMirrorStyle : undefined}>
            <Icon
              size={iconSize}
              color={resolvedIconColor}
              fill={active ? theme.colors.accentBrand : 'none'}
              strokeWidth={1.75}
            />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );

  if (!badgeText) {
    return button;
  }

  // Outer non-clipping wrapper prevents badge clipping on circular buttons.
  return (
    <View style={[styles.wrapper, style]}>
      {button}
      <View
        pointerEvents="none"
        style={[
          styles.badge,
          {
            backgroundColor: theme.colors.accentBrand,
            borderColor: theme.colors.background,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AppText
          variant="caption"
          color="accentForeground"
          weight="bold"
          tabularNums
          style={styles.badgeText}
        >
          {badgeText}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    end: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
  },
});
