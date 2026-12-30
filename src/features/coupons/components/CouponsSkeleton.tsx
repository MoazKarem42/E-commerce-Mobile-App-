import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface CouponsSkeletonProps {
  count?: number;
}

export function CouponsSkeleton({ count = 3 }: CouponsSkeletonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.listGap }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppSurface
          key={index}
          variant="card"
          radius="card"
          padding="lg"
          style={[styles.card, { gap: theme.spacing.md }]}
        >
          <View style={{ gap: theme.spacing.xs }}>
            <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
              <Skeleton width="42%" height={22} radius="xs" />
              <Skeleton width={76} height={20} radius="pill" />
            </View>
            <Skeleton width={88} height={22} radius="xs" />
          </View>

          <Skeleton width="58%" height={16} radius="xs" />

          <AppDivider />

          <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <Skeleton height={theme.sizing.buttonHeight.sm} radius="control" style={styles.flex} />
            <Skeleton height={theme.sizing.buttonHeight.sm} radius="control" style={styles.flex} />
          </View>
        </AppSurface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
