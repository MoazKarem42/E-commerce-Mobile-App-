import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface AdminReviewsSkeletonProps {
  count?: number;
}

export function AdminReviewsSkeleton({ count = 5 }: AdminReviewsSkeletonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.sm }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard key={`review-skeleton-${index}`} variant="surface" padding="md" bordered>
          <View style={{ gap: theme.spacing.sm }}>
            <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
              <Skeleton
                width={theme.sizing.avatarSize.sm}
                height={theme.sizing.avatarSize.sm}
                radius="full"
              />
              <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
                <Skeleton width="52%" height={theme.spacing.md} radius="xs" />
                <Skeleton width="30%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
              </View>
              <Skeleton
                width={theme.spacing.xxxl + theme.spacing.lg}
                height={theme.spacing.xl}
                radius="control"
              />
            </View>

            <Skeleton width="44%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />

            <View style={{ gap: theme.spacing.xxs }}>
              <Skeleton width="100%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
              <Skeleton width="76%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
            </View>

            <AppDivider />

            <Skeleton width="100%" height={theme.sizing.buttonHeight.sm} radius="button" />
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
    alignItems: 'center',
    width: '100%',
  },
  authorMeta: {
    flex: 1,
    minWidth: 0,
  },
});
