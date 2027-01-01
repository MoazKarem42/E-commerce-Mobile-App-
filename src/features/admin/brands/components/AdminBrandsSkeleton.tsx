import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

const THUMBNAIL_SIZE = 48;

export interface AdminBrandsSkeletonProps {
  count?: number;
}

export function AdminBrandsSkeleton({ count = 6 }: AdminBrandsSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.sm }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={`brand-skeleton-${index}`} variant="surface" padding="md" bordered>
          <View style={[styles.row, { gap: theme.spacing.md }]}>
            <Skeleton width={THUMBNAIL_SIZE} height={THUMBNAIL_SIZE} radius="control" />
            <View style={[styles.info, { gap: theme.spacing.xs }]}>
              <Skeleton width="68%" height={16} radius="xs" />
              <Skeleton width="46%" height={12} radius="xs" />
            </View>
            <View style={[styles.actions, { gap: theme.spacing.xs }]}>
              <Skeleton width={52} height={theme.sizing.buttonHeight.sm} radius="button" />
              <Skeleton width={64} height={theme.sizing.buttonHeight.sm} radius="button" />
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
