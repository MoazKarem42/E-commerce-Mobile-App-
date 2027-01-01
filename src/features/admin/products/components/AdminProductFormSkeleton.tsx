import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export function AdminProductFormSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.lg }}
    >
      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="35%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton
          width="100%"
          height={theme.sizing.thumbnailSize.xl + theme.spacing.lg}
          radius="card"
        />
        <View style={[styles.row, { gap: theme.spacing.sm }]}>
          <Skeleton
            width={theme.sizing.thumbnailSize.lg}
            height={theme.sizing.thumbnailSize.lg}
            radius="control"
          />
          <Skeleton
            width={theme.sizing.thumbnailSize.lg}
            height={theme.sizing.thumbnailSize.lg}
            radius="control"
          />
          <Skeleton
            width={theme.sizing.thumbnailSize.lg}
            height={theme.sizing.thumbnailSize.lg}
            radius="control"
          />
        </View>
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="45%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.textAreaMin} radius="input" />
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="40%" height={theme.sizing.iconSize.md} radius="xs" />
        <View style={[styles.row, { gap: theme.spacing.sm }]}>
          <Skeleton width="48%" height={theme.sizing.inputHeight.md} radius="input" />
          <Skeleton width="48%" height={theme.sizing.inputHeight.md} radius="input" />
        </View>
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="50%" height={theme.sizing.iconSize.md} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
