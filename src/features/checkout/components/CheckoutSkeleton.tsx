import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';

export function CheckoutSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        {
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.lg,
          gap: theme.spacing.xl,
        },
      ]}
    >
      <View style={{ gap: theme.spacing.sm }}>
        <Skeleton width="42%" height={18} radius="xs" />
        <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.sm }}>
          <Skeleton width="35%" height={16} radius="xs" />
          <Skeleton width="48%" height={14} radius="xs" />
          <Skeleton width="85%" height={14} radius="xs" />
        </AppSurface>
        <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.sm }}>
          <Skeleton width="30%" height={16} radius="xs" />
          <Skeleton width="45%" height={14} radius="xs" />
          <Skeleton width="78%" height={14} radius="xs" />
        </AppSurface>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <Skeleton width="38%" height={18} radius="xs" />
        <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.xs }}>
          <Skeleton width="52%" height={16} radius="xs" />
          <Skeleton width="70%" height={14} radius="xs" />
        </AppSurface>
        <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.xs }}>
          <Skeleton width="58%" height={16} radius="xs" />
          <Skeleton width="74%" height={14} radius="xs" />
        </AppSurface>
      </View>

      <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="48%" height={18} radius="xs" />
        <View style={styles.row}>
          <Skeleton width="36%" height={14} radius="xs" />
          <Skeleton width="24%" height={14} radius="xs" />
        </View>
        <View style={styles.row}>
          <Skeleton width="28%" height={14} radius="xs" />
          <Skeleton width="20%" height={14} radius="xs" />
        </View>
        <View style={styles.row}>
          <Skeleton width="24%" height={18} radius="xs" />
          <Skeleton width="30%" height={18} radius="xs" />
        </View>
      </AppSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
