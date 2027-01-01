import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminCouponsSkeletonProps {
  count?: number;
}

export function AdminCouponsSkeleton({ count = 5 }: AdminCouponsSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.sm }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={`coupon-skeleton-${index}`} variant="surface" padding="md" bordered>
          <View style={{ gap: theme.spacing.sm }}>
            <View style={[styles.rowBetween, { gap: theme.spacing.sm }]}>
              <Skeleton width="42%" height={theme.spacing.lg} radius="xs" />
              <Skeleton width="24%" height={theme.spacing.xl} radius="sm" />
            </View>
            <View style={[styles.rowBetween, { gap: theme.spacing.sm }]}>
              <Skeleton width="22%" height={theme.spacing.xl} radius="pill" />
              <Skeleton width="36%" height={theme.spacing.md} radius="xs" />
            </View>
            <AppDivider />
            <View style={[styles.actionsRow, { gap: theme.spacing.xs }]}>
              <Skeleton
                width={theme.sizing.buttonHeight.sm * 2}
                height={theme.sizing.buttonHeight.sm}
                radius="button"
              />
              <Skeleton
                width={theme.sizing.buttonHeight.sm * 2}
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
  container: {
    width: '100%',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: '100%',
  },
});
