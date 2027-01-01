import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_ORDERS_DEFAULTS } from '../constants';

export interface AdminOrdersSkeletonProps {
  count?: number;
}

export function AdminOrdersSkeleton({
  count = ADMIN_ORDERS_DEFAULTS.SKELETON_COUNT,
}: AdminOrdersSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.listGap }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={index} padding="md" style={{ gap: theme.spacing.sm }}>
          <View style={styles.spaceBetweenRow}>
            <Skeleton width="38%" height={theme.sizing.iconSize.md} radius="xs" />
            <Skeleton width="24%" height={theme.spacing.md} radius="xs" />
          </View>
          <View style={styles.spaceBetweenRow}>
            <Skeleton width="60%" height={theme.sizing.iconSize.xs} radius="xs" />
            <Skeleton width="18%" height={theme.spacing.md} radius="xs" />
          </View>
          <View style={[styles.badgeRow, { gap: theme.spacing.xs }]}>
            <Skeleton
              width={theme.sizing.thumbnailSize.md + theme.spacing.sm}
              height={theme.spacing.xxl}
              radius="pill"
            />
            <Skeleton width={theme.sizing.avatarSize.md} height={theme.spacing.xxl} radius="pill" />
          </View>
          <AppDivider />
          <View style={styles.spaceBetweenRow}>
            <Skeleton width="28%" height={theme.sizing.iconSize.md} radius="xs" />
            <Skeleton
              width={theme.sizing.thumbnailSize.lg}
              height={theme.sizing.buttonHeight.sm}
              radius="button"
            />
          </View>
        </AppCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  spaceBetweenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
