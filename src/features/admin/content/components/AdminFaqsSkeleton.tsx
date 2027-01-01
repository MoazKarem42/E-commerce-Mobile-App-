import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_CONTENT_LIMITS } from '../constants';

export interface AdminFaqsSkeletonProps {
  count?: number;
}

export function AdminFaqsSkeleton({
  count = ADMIN_CONTENT_LIMITS.SKELETON_FAQ_COUNT,
}: AdminFaqsSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.sm }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppSurface key={index} variant="card" radius="card" padding="lg" style={styles.card}>
          <View style={{ gap: theme.spacing.sm }}>
            <Skeleton width={theme.spacing.xxxl} height={theme.spacing.lg} radius="pill" />
            <Skeleton width="85%" height={theme.spacing.md} radius="xs" />
          </View>
          <AppDivider style={{ marginVertical: theme.spacing.md }} />
          <View style={styles.footerRow}>
            <View style={[styles.buttonGroup, { gap: theme.spacing.xs }]}>
              <Skeleton
                width={theme.sizing.buttonHeight.sm}
                height={theme.sizing.buttonHeight.sm}
                radius="control"
              />
              <Skeleton
                width={theme.sizing.buttonHeight.sm}
                height={theme.sizing.buttonHeight.sm}
                radius="control"
              />
            </View>
            <View style={[styles.buttonGroup, { gap: theme.spacing.xs }]}>
              <Skeleton
                width={theme.spacing.xxxl + theme.spacing.xl}
                height={theme.sizing.buttonHeight.sm}
                radius="button"
              />
              <Skeleton
                width={theme.spacing.xxxl + theme.spacing.xl}
                height={theme.sizing.buttonHeight.sm}
                radius="button"
              />
            </View>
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
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
