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
        <Skeleton width="35%" height={18} radius="xs" />
        <Skeleton width="100%" height={112} radius="card" />
        <View style={[styles.row, { gap: theme.spacing.sm }]}>
          <Skeleton width={80} height={80} radius="control" />
          <Skeleton width={80} height={80} radius="control" />
          <Skeleton width={80} height={80} radius="control" />
        </View>
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="45%" height={18} radius="xs" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        <Skeleton width="100%" height={theme.sizing.inputHeight.textAreaMin} radius="input" />
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="40%" height={18} radius="xs" />
        <View style={[styles.row, { gap: theme.spacing.sm }]}>
          <Skeleton width="48%" height={theme.sizing.inputHeight.md} radius="input" />
          <Skeleton width="48%" height={theme.sizing.inputHeight.md} radius="input" />
        </View>
        <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="50%" height={18} radius="xs" />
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
