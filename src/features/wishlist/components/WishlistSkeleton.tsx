import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface WishlistSkeletonProps {
  count?: number;
}

export function WishlistSkeleton({ count = 3 }: WishlistSkeletonProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.listGap }}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={[
            styles.card,
            {
              flexDirection: rowDirection,
              backgroundColor: theme.colors.surfaceCard,
              borderColor: theme.colors.border,
              borderWidth: theme.sizing.borderWidth,
              borderRadius: theme.radius.card,
              padding: theme.spacing.cardPaddingCompact,
              gap: theme.spacing.md,
            },
          ]}
        >
          <Skeleton
            width={theme.sizing.thumbnailSize.xl}
            height={theme.sizing.thumbnailSize.xl}
            radius="sm"
          />

          <View style={[styles.body, { gap: theme.spacing.xs }]}>
            <View
              style={[styles.headerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
            >
              <View style={[styles.titleLines, { gap: theme.spacing.xxs }]}>
                <Skeleton width="88%" height={16} radius="xs" />
                <Skeleton width="58%" height={16} radius="xs" />
              </View>
              <Skeleton width={28} height={28} radius="control" />
            </View>

            <Skeleton width="42%" height={18} radius="xs" />
            <Skeleton
              width={112}
              height={36}
              radius="button"
              style={{ marginTop: theme.spacing.xs }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'flex-start',
  },
  body: {
    flex: 1,
  },
  headerRow: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleLines: {
    flex: 1,
  },
});
