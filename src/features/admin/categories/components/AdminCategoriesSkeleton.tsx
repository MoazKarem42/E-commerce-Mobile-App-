import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminCategoriesSkeletonProps {
  count?: number;
}

const THUMBNAIL_SIZE = 48;

export function AdminCategoriesSkeleton({ count = 6 }: AdminCategoriesSkeletonProps) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.listGap }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={index} padding="md">
          <View style={[styles.row, { gap: theme.spacing.md }]}>
            <Skeleton width={THUMBNAIL_SIZE} height={THUMBNAIL_SIZE} radius="sm" />
            <View style={[styles.textColumn, { gap: theme.spacing.xs }]}>
              <Skeleton width="62%" height={16} radius="xs" />
              <Skeleton width="42%" height={12} radius="xs" />
            </View>
            <View style={[styles.actions, { gap: theme.spacing.xs }]}>
              <Skeleton width={52} height={theme.sizing.buttonHeight.sm} radius="button" />
              <Skeleton width={60} height={theme.sizing.buttonHeight.sm} radius="button" />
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
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
