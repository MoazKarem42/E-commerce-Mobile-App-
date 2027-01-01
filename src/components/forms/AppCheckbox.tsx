import { Check } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { ValidationMessage } from './ValidationMessage';

export interface AppCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppCheckbox({
  checked,
  onChange,
  label,
  description,
  error,
  disabled = false,
  accessibilityLabel,
  style,
}: AppCheckboxProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const progress = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    progress.set(
      withTiming(checked ? 1 : 0, {
        duration: theme.motion.durations.fast,
      }),
    );
  }, [checked, progress, theme.motion.durations.fast]);

  const boxAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.surfaceControl, theme.colors.accent],
    ),
    borderColor: error
      ? theme.colors.borderError
      : interpolateColor(progress.value, [0, 1], [theme.colors.borderStrong, theme.colors.accent]),
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.6, 1]) }],
  }));

  return (
    <View style={[styles.root, { gap: theme.spacing.xs }, style]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={() => onChange(!checked)}
        style={[
          styles.row,
          {
            minHeight: theme.sizing.minTouchTarget,
            flexDirection: rowDirection,
            gap: theme.spacing.md,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.box,
            {
              borderRadius: theme.radius.xs,
            },
            boxAnimatedStyle,
          ]}
        >
          <Animated.View style={checkAnimatedStyle}>
            <Check
              size={theme.sizing.iconSize.xs}
              color={theme.colors.accentForeground}
              strokeWidth={theme.sizing.iconStroke.emphasis}
            />
          </Animated.View>
        </Animated.View>

        {label || description ? (
          <View style={[styles.textBlock, { gap: theme.spacing.xxs }]}>
            {label ? (
              <AppText variant="body" color="textPrimary">
                {label}
              </AppText>
            ) : null}
            {description ? (
              <AppText variant="bodySmall" color="textSecondary">
                {description}
              </AppText>
            ) : null}
          </View>
        ) : null}
      </Pressable>

      {error ? <ValidationMessage message={error} tone="error" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  row: {
    alignItems: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
});
