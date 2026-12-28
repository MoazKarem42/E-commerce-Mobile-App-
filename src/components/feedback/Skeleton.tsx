import React, { useEffect } from 'react';
import {
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { RadiusToken } from '@/theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: RadiusToken;
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = 'xs',
  circle = false,
  style,
}: SkeletonProps) {
  const { theme } = useAppTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: 900,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.skeletonBase, theme.colors.skeletonHighlight],
    ),
    opacity: 0.72 + progress.value * 0.28,
  }));

  const resolvedRadius = circle ? theme.radius.pill : theme.radius[radius];

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no"
      style={[
        {
          width,
          height,
          borderRadius: resolvedRadius,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export interface ProductCardSkeletonProps {
  style?: StyleProp<ViewStyle>;
}

export function ProductCardSkeleton({ style }: ProductCardSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          padding: theme.spacing.cardPaddingCompact,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <Skeleton width="100%" height={140} radius="sm" />
      <Skeleton width="45%" height={12} radius="xs" />
      <Skeleton width="90%" height={16} radius="xs" />
      <Skeleton width="65%" height={14} radius="xs" />
      <View style={[styles.cardFooter, { marginTop: theme.spacing.xs }]}>
        <Skeleton width="42%" height={20} radius="xs" />
        <Skeleton width={36} height={36} radius="control" />
      </View>
    </View>
  );
}

export interface ListRowSkeletonProps {
  showAvatar?: boolean;
  showTrailing?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ListRowSkeleton({
  showAvatar = true,
  showTrailing = true,
  style,
}: ListRowSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.row,
        {
          paddingHorizontal: theme.spacing.cardPadding,
          paddingVertical: theme.spacing.md,
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      {showAvatar ? <Skeleton width={40} height={40} circle /> : null}
      <View style={[styles.rowContent, { gap: theme.spacing.xs }]}>
        <Skeleton width="60%" height={14} radius="xs" />
        <Skeleton width="40%" height={12} radius="xs" />
      </View>
      {showTrailing ? <Skeleton width={48} height={16} radius="xs" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    width: '100%',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  rowContent: {
    flex: 1,
  },
});
