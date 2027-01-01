import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminBlogsSkeletonProps {
  count?: number;
}

export function AdminBlogsSkeleton({ count = 5 }: AdminBlogsSkeletonProps) {
  const { theme } = useAppTheme();
  const thumbWidth = theme.sizing.thumbnailSize.xl;
  const thumbHeight = Math.round(thumbWidth / theme.sizing.productImageRatio.journal);

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.sm }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={`blog-skeleton-${index}`} variant="surface" padding="md" bordered>
          <View style={{ gap: theme.spacing.md }}>
            <View style={[styles.topRow, { gap: theme.spacing.md }]}>
              <Skeleton width={thumbWidth} height={thumbHeight} radius="control" />
              <View style={[styles.info, { gap: theme.spacing.xs }]}>
                <Skeleton width={68} height={theme.spacing.lg} radius="pill" />
                <Skeleton width="90%" height={theme.spacing.md} radius="xs" />
                <Skeleton width="55%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
              </View>
            </View>
            <View
              style={[
                styles.actionsRow,
                {
                  borderTopColor: theme.colors.borderSubtle,
                  borderTopWidth: theme.sizing.borderWidth,
                  paddingTop: theme.spacing.sm,
                  gap: theme.spacing.sm,
                },
              ]}
            >
              <Skeleton width="48%" height={theme.sizing.buttonHeight.sm} radius="button" />
              <Skeleton width="48%" height={theme.sizing.buttonHeight.sm} radius="button" />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
