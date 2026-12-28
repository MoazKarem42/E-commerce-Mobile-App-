import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { TypographyVariant } from '@/theme';

export type SectionHeaderSize = 'lg' | 'md' | 'sm' | 'eyebrow';

export interface SectionHeaderProps {
  title: string;
  size?: SectionHeaderSize;
  actionLabel?: string;
  onActionPress?: () => void;
  trailingValue?: string;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_MAP: Record<SectionHeaderSize, TypographyVariant> = {
  lg: 'sectionTitle',
  md: 'subheading',
  sm: 'title',
  eyebrow: 'overline',
};

export function SectionHeader({
  title,
  size = 'md',
  actionLabel,
  onActionPress,
  trailingValue,
  style,
}: SectionHeaderProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();

  return (
    <View style={[styles.container, { gap: theme.spacing.sm }, style]}>
      <AppText
        variant={VARIANT_MAP[size]}
        color={size === 'eyebrow' ? 'textMuted' : 'textPrimary'}
        numberOfLines={1}
        style={styles.title}
      >
        {title}
      </AppText>

      {trailingValue ? (
        <AppText variant="bodySmall" color="textMuted" tabularNums>
          {trailingValue}
        </AppText>
      ) : null}

      {actionLabel && onActionPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={onActionPress}
          style={({ pressed }) => [
            styles.action,
            {
              gap: theme.spacing.xxs,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <AppText variant="label" color="accentText">
            {actionLabel}
          </AppText>
          <View style={iconMirrorStyle}>
            <ChevronRight size={theme.sizing.iconSize.sm} color={theme.colors.accentText} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  title: {
    flex: 1,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 32,
  },
});
