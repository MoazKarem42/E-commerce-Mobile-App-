import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export function AdminCustomerDetailSkeleton() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const avatarSize = theme.sizing.avatarSize.md;

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { gap: theme.spacing.lg }]}
    >
      <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.lg }}>
        <View style={[styles.profileRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
          <Skeleton width={avatarSize} height={avatarSize} radius="full" />
          <View style={[styles.profileInfo, { gap: theme.spacing.xs }]}>
            <Skeleton width="58%" height={theme.spacing.xl} radius="xs" />
            <Skeleton width="76%" height={theme.sizing.iconSize.xs} radius="xs" />
            <Skeleton width="44%" height={theme.sizing.iconSize.xs} radius="xs" />
          </View>
        </View>

        <View style={[styles.kpiRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <View style={styles.flexOne}>
            <Skeleton width="100%" height={theme.sizing.thumbnailSize.lg} radius="card" />
          </View>
          <View style={styles.flexOne}>
            <Skeleton width="100%" height={theme.sizing.thumbnailSize.lg} radius="card" />
          </View>
        </View>
      </AppCard>

      <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
        <Skeleton width="48%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.thumbnailSize.lg} radius="card" />
      </AppCard>

      <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
        <Skeleton width="40%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.buttonHeight.md} radius="button" />
      </AppCard>

      <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
        <Skeleton width="44%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.buttonHeight.md} radius="button" />
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  profileRow: {
    alignItems: 'center',
    width: '100%',
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  kpiRow: {
    width: '100%',
  },
  flexOne: {
    flex: 1,
  },
});
