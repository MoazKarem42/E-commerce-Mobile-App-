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
        },
        style,
      ]}
    >
      <View style={[styles.cardMedia, { aspectRatio: theme.sizing.productImageRatio.card }]}>
        <Skeleton width="100%" height="100%" radius="none" />
      </View>
      <View style={{ padding: theme.spacing.cardPaddingCompact, gap: theme.spacing.xs }}>
        <Skeleton width="88%" height={14} radius="xs" />
        <Skeleton width="58%" height={14} radius="xs" />
        <Skeleton width="46%" height={18} radius="xs" style={{ marginTop: theme.spacing.xs }} />
      </View>
    </View>
  );
}

export function OrderCardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.orderCard,
        {
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          padding: theme.spacing.cardPadding,
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={styles.cardFooter}>
        <View style={{ gap: theme.spacing.xs, flex: 1 }}>
          <Skeleton width="45%" height={16} radius="xs" />
          <Skeleton width="32%" height={12} radius="xs" />
        </View>
        <Skeleton width={76} height={24} radius="sm" />
      </View>
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <Skeleton width={56} height={56} radius="sm" />
        <View style={{ flex: 1, gap: theme.spacing.xs }}>
          <Skeleton width="72%" height={14} radius="xs" />
          <Skeleton width="40%" height={12} radius="xs" />
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Skeleton width="30%" height={14} radius="xs" />
        <Skeleton width="28%" height={18} radius="xs" />
      </View>
    </View>
  );
}

export function AddressCardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.orderCard,
        {
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          padding: theme.spacing.cardPadding,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <View style={styles.cardFooter}>
        <Skeleton width="38%" height={16} radius="xs" />
        <Skeleton width={64} height={22} radius="sm" />
      </View>
      <Skeleton width="85%" height={14} radius="xs" />
      <Skeleton width="55%" height={14} radius="xs" />
      <Skeleton width="42%" height={12} radius="xs" style={{ marginTop: theme.spacing.xxs }} />
    </View>
  );
}

export function OrderStatusSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[{ gap: theme.spacing.lg, alignItems: 'center', width: '100%' }, style]}
    >
      <Skeleton width={72} height={72} circle />
      <View style={{ alignItems: 'center', gap: theme.spacing.xs, width: '100%' }}>
        <Skeleton width="62%" height={24} radius="xs" />
        <Skeleton width="78%" height={14} radius="xs" />
      </View>
      <View
        style={[
          styles.orderCard,
          {
            backgroundColor: theme.colors.surfaceCard,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.card,
            padding: theme.spacing.cardPadding,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={styles.cardFooter}>
          <Skeleton width="35%" height={14} radius="xs" />
          <Skeleton width="28%" height={14} radius="xs" />
        </View>
        <View style={styles.cardFooter}>
          <Skeleton width="40%" height={14} radius="xs" />
          <Skeleton width="24%" height={14} radius="xs" />
        </View>
        <View style={styles.cardFooter}>
          <Skeleton width="30%" height={16} radius="xs" />
          <Skeleton width="32%" height={18} radius="xs" />
        </View>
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
    overflow: 'hidden',
  },
  cardMedia: {
    width: '100%',
    overflow: 'hidden',
  },
  orderCard: {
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
