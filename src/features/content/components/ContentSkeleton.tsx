import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';

export type ContentSkeletonVariant = 'about' | 'faqs';

export interface ContentSkeletonProps {
  variant?: ContentSkeletonVariant;
}

const ABOUT_CARDS = [0, 1, 2] as const;
const FAQ_ROWS = [0, 1, 2, 3, 4] as const;

export function ContentSkeleton({ variant = 'about' }: ContentSkeletonProps) {
  const { theme } = useAppTheme();

  if (variant === 'faqs') {
    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.container,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            gap: theme.spacing.listGap,
          },
        ]}
      >
        {FAQ_ROWS.map((index) => (
          <AppSurface key={index} variant="card" radius="card" padding="lg">
            <View style={[styles.faqRow, { gap: theme.spacing.md }]}>
              <Skeleton width="82%" height={16} radius="xs" />
              <Skeleton width={20} height={20} radius="xs" />
            </View>
          </AppSurface>
        ))}
      </View>
    );
  }

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        {
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.lg,
          gap: theme.spacing.lg,
        },
      ]}
    >
      {ABOUT_CARDS.map((index) => (
        <AppSurface key={index} variant="card" radius="card" padding="lg">
          <View style={{ gap: theme.spacing.sm }}>
            <Skeleton width="48%" height={18} radius="xs" />
            <Skeleton width="100%" height={14} radius="xs" />
            <Skeleton width="92%" height={14} radius="xs" />
            <Skeleton width="76%" height={14} radius="xs" />
          </View>
        </AppSurface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
