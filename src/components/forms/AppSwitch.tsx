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

export interface AppSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const TRACK_WIDTH = 44;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 20;
const TRACK_PADDING = 2;
const TRAVEL = TRACK_WIDTH - THUMB_SIZE - TRACK_PADDING * 2;

export function AppSwitch({
  value,
  onValueChange,
  label,
  description,
  disabled = false,
  accessibilityLabel,
  style,
}: AppSwitchProps) {
  const { theme } = useAppTheme();
  const { isRTL, rowDirection } = useDirection();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.set(
      withTiming(value ? 1 : 0, {
        duration: theme.motion.durations.feedback,
      }),
    );
  }, [progress, theme.motion.durations.feedback, value]);

  const trackAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.borderStrong, theme.colors.accent],
    ),
  }));

  // Direction-aware travel so ON always slides toward the logical end.
  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [0, isRTL ? -TRAVEL : TRAVEL]),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={[
        styles.row,
        {
          minHeight: theme.sizing.minTouchTarget,
          flexDirection: rowDirection,
          gap: theme.spacing.md,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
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

      <Animated.View
        style={[
          styles.track,
          {
            borderRadius: theme.radius.pill,
          },
          trackAnimatedStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              borderRadius: theme.radius.full,
              backgroundColor: theme.colors.accentForeground,
            },
            thumbAnimatedStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textBlock: {
    flex: 1,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    padding: TRACK_PADDING,
    justifyContent: 'center',
    flexShrink: 0,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
  },
});
