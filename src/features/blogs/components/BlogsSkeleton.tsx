import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';

import { BLOGS_LAYOUT } from '../constants';

const SKELETON_CARDS = [true, false, true] as const;

export function BlogsSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        {
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.sm,
          gap: theme.spacing.listGap,
        },
      ]}
    >
      {SKELETON_CARDS.map((withCover, index) => (
        <AppSurface key={index} variant="card" radius="card" padding="none" style={styles.card}>
          {withCover ? (
            <Skeleton width="100%" height={BLOGS_LAYOUT.CARD_COVER_HEIGHT} radius="none" />
          ) : null}
          <View style={{ padding: theme.spacing.cardPadding, gap: theme.spacing.sm }}>
            <Skeleton width="28%" height={12} radius="xs" />
            <Skeleton width="88%" height={18} radius="xs" />
            <Skeleton width="96%" height={14} radius="xs" />
            <Skeleton width="72%" height={14} radius="xs" />
            <Skeleton width="42%" height={12} radius="xs" />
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
  card: {
    width: '100%',
    overflow: 'hidden',
  },
});
