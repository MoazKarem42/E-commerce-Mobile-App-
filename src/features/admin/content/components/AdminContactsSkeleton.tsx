import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_CONTENT_LIMITS } from '../constants';

export interface AdminContactsSkeletonProps {
  count?: number;
}

export function AdminContactsSkeleton({
  count = ADMIN_CONTENT_LIMITS.SKELETON_CONTACT_COUNT,
}: AdminContactsSkeletonProps) {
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
            <View style={styles.topRow}>
              <Skeleton width="42%" height={theme.spacing.md} radius="xs" />
              <Skeleton
                width={theme.spacing.xxxl + theme.spacing.lg}
                height={theme.spacing.lg + theme.spacing.xxs}
                radius="pill"
              />
            </View>
            <Skeleton width="68%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.spacing.sm + theme.spacing.xs} radius="xs" />
            <View style={styles.bottomRow}>
              <Skeleton width="45%" height={theme.spacing.sm + theme.spacing.xxs} radius="xs" />
              <Skeleton width="24%" height={theme.spacing.sm + theme.spacing.xxs} radius="xs" />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
