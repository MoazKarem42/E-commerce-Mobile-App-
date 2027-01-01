import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AdminStatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  sublabel?: string;
  sublabelTone?: TextColorToken;
  loading?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  sublabel,
  sublabelTone = 'textMuted',
  loading = false,
  onPress,
  style,
}: AdminStatCardProps) {
  const { theme } = useAppTheme();

  const cardContent = (
    <AppCard
      padding="cardPadding"
      style={[
        styles.card,
        {
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <View style={[styles.topRow, { gap: theme.spacing.sm }]}>
        <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.label}>
          {label}
        </AppText>
        <Icon size={theme.sizing.iconSize.md} color={theme.colors.textMuted} />
      </View>

      {loading ? (
        <View style={{ gap: theme.spacing.xs }}>
          <Skeleton width="48%" height={theme.spacing.xl + theme.spacing.xs} radius="xs" />
          <Skeleton width="72%" height={theme.spacing.md + theme.spacing.xxs} radius="xs" />
        </View>
      ) : (
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="numericEmphasis" color="textPrimary" tabularNums numberOfLines={1}>
            {value}
          </AppText>
          {sublabel ? (
            <AppText variant="bodySmall" color={sublabelTone} numberOfLines={1}>
              {sublabel}
            </AppText>
          ) : null}
        </View>
      )}
    </AppCard>
  );

  if (!onPress) {
    return cardContent;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${String(value)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, { opacity: pressed ? 0.82 : 1 }]}
    >
      {cardContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  card: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flex: 1,
  },
});
