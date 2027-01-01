import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';

export interface AdminProductsSkeletonProps {
  count?: number;
}

export function AdminProductsSkeleton({
  count = ADMIN_PRODUCTS_DEFAULTS.SKELETON_COUNT,
}: AdminProductsSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.listGap }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={index} padding="md" style={{ gap: theme.spacing.md }}>
          <View style={[styles.topRow, { gap: theme.spacing.md }]}>
            <Skeleton
              width={theme.sizing.thumbnailSize.md}
              height={theme.sizing.thumbnailSize.md}
              radius="sm"
            />
            <View style={[styles.infoColumn, { gap: theme.spacing.xs }]}>
              <Skeleton width="85%" height={theme.spacing.lg} radius="xs" />
              <Skeleton width="55%" height={theme.spacing.md} radius="xs" />
              <Skeleton width="40%" height={theme.spacing.lg} radius="xs" />
            </View>
          </View>
          <AppDivider />
          <View style={styles.footerRow}>
            <Skeleton
              width={theme.sizing.thumbnailSize.xl}
              height={theme.spacing.xxl}
              radius="pill"
            />
            <View style={[styles.actionsRow, { gap: theme.spacing.sm }]}>
              <Skeleton
                width={theme.sizing.avatarSize.lg}
                height={theme.sizing.buttonHeight.sm}
                radius="button"
              />
              <Skeleton
                width={theme.sizing.avatarSize.lg}
                height={theme.sizing.buttonHeight.sm}
                radius="button"
              />
            </View>
          </View>
        </AppCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoColumn: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
