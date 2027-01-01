import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminCategoriesSkeletonProps {
  count?: number;
}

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
            <Skeleton
              width={theme.sizing.thumbnailSize.sm}
              height={theme.sizing.thumbnailSize.sm}
              radius="sm"
            />
            <View style={[styles.textColumn, { gap: theme.spacing.xs }]}>
              <Skeleton width="62%" height={theme.spacing.lg} radius="xs" />
              <Skeleton width="42%" height={theme.spacing.md} radius="xs" />
            </View>
            <View style={[styles.actions, { gap: theme.spacing.xs }]}>
              <Skeleton
                width={theme.sizing.inputHeight.md}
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
