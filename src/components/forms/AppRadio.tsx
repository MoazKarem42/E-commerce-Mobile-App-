import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type RadioVariant = 'inline' | 'card';

export interface AppRadioProps {
  selected: boolean;
  onSelect: () => void;
  label: string;
  description?: string;
  variant?: RadioVariant;
  disabled?: boolean;
  badgeLabel?: string;
  leadingIcon?: React.ReactNode;
  trailingContent?: React.ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppRadio({
  selected,
  onSelect,
  label,
  description,
  variant = 'inline',
  disabled = false,
  badgeLabel,
  leadingIcon,
  trailingContent,
  accessibilityLabel,
  style,
}: AppRadioProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const isCard = variant === 'card';

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, checked: selected, disabled }}
      disabled={disabled}
      onPress={onSelect}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: theme.sizing.minTouchTarget,
          flexDirection: rowDirection,
          gap: theme.spacing.md,
          opacity: disabled ? 0.6 : pressed ? 0.88 : 1,
        },
        isCard && {
          backgroundColor: theme.colors.surfaceCard,
          borderRadius: theme.radius.card,
          borderWidth: theme.sizing.borderWidth,
          borderColor: selected ? theme.colors.borderSelected : theme.colors.border,
          padding: theme.spacing.md + theme.spacing.xxs,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.outerRing,
          {
            borderRadius: theme.radius.full,
            borderColor: selected ? theme.colors.accent : theme.colors.borderStrong,
          },
        ]}
      >
        {selected ? (
          <View
            style={[
              styles.innerDot,
              {
                borderRadius: theme.radius.full,
                backgroundColor: theme.colors.accent,
              },
            ]}
          />
        ) : null}
      </View>

      {leadingIcon ? <View style={styles.iconSlot}>{leadingIcon}</View> : null}

      <View style={[styles.textBlock, { gap: theme.spacing.xxs }]}>
        <View style={[styles.labelRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <AppText
            variant="title"
            color={disabled ? 'textDisabled' : 'textPrimary'}
            style={styles.label}
          >
            {label}
          </AppText>
          {badgeLabel ? (
            <AppBadge label={badgeLabel} tone="neutral" size="sm" shape="pill" />
          ) : null}
        </View>
        {description ? (
          <AppText variant="bodySmall" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>

      {trailingContent ? <View style={styles.trailingSlot}>{trailingContent}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    alignItems: 'center',
  },
  outerRing: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  innerDot: {
    width: 10,
    height: 10,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
  },
  labelRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  label: {
    flexShrink: 1,
  },
  trailingSlot: {
    flexShrink: 0,
  },
});
