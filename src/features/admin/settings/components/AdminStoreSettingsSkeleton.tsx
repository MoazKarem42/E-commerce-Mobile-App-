import React from 'react';
import { View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export function AdminStoreSettingsSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <Skeleton
        width="100%"
        height={theme.sizing.inputHeight.md + theme.spacing.xl}
        radius="card"
      />

      <AppCard variant="surface" padding="lg" bordered>
        <View style={{ gap: theme.spacing.formGap }}>
          <View style={{ gap: theme.spacing.xs }}>
            <Skeleton width="32%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          </View>
          <View style={{ gap: theme.spacing.xs }}>
            <Skeleton width="36%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          </View>
          <View style={{ gap: theme.spacing.xs }}>
            <Skeleton width="34%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.textAreaMin} radius="input" />
          </View>
          <View style={{ gap: theme.spacing.xs }}>
            <Skeleton width="28%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          </View>
          <View style={{ gap: theme.spacing.xs }}>
            <Skeleton width="38%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          </View>
        </View>
      </AppCard>

      <AppCard variant="surface" padding="lg" bordered>
        <View style={{ gap: theme.spacing.md }}>
          <Skeleton width="40%" height={theme.spacing.lg} radius="xs" />
          <Skeleton width="90%" height={theme.spacing.md} radius="xs" />
          <Skeleton width="100%" height={theme.sizing.buttonHeight.lg} radius="button" />
        </View>
      </AppCard>
    </View>
  );
}
