import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface AdminCustomersSkeletonProps {
  count?: number;
}

export function AdminCustomersSkeleton({ count = 5 }: AdminCustomersSkeletonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const avatarSize = theme.sizing.avatarSize.sm;

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.sm }]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <AppCard
          key={`customer-skeleton-${index}`}
          variant="surface"
          padding="md"
          bordered
          style={{ gap: theme.spacing.md }}
        >
          <View style={[styles.topRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
            <Skeleton width={avatarSize} height={avatarSize} radius="full" />
            <View style={[styles.info, { gap: theme.spacing.xs }]}>
              <View style={[styles.spaceBetween, { flexDirection: rowDirection }]}>
                <Skeleton width="52%" height={theme.spacing.lg} radius="xs" />
                <Skeleton
                  width={theme.sizing.avatarSize.lg}
                  height={theme.sizing.iconSize.xl}
                  radius="pill"
                />
              </View>
              <Skeleton width="72%" height={theme.spacing.md} radius="xs" />
              <Skeleton width="42%" height={theme.spacing.md} radius="xs" />
            </View>
          </View>

          <AppDivider />

          <View style={[styles.spaceBetween, { flexDirection: rowDirection }]}>
            <View style={[styles.metaRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
              <Skeleton
                width={theme.sizing.avatarSize.lg}
                height={theme.spacing.xl}
                radius="pill"
              />
              <Skeleton
                width={theme.sizing.thumbnailSize.xl}
                height={theme.spacing.md}
                radius="xs"
              />
            </View>
            <Skeleton
              width={theme.sizing.thumbnailSize.xl}
              height={theme.sizing.buttonHeight.sm}
              radius="button"
            />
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
    alignItems: 'center',
    width: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  spaceBetween: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  metaRow: {
    alignItems: 'center',
  },
});
