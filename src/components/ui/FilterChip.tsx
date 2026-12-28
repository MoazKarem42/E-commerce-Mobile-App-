import { type LucideIcon, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText } from './AppText';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  startIcon?: LucideIcon;
  disabled?: boolean;
  accessibilityLabel?: string;
  removeAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  onRemove,
  startIcon: StartIcon,
  disabled = false,
  accessibilityLabel,
  removeAccessibilityLabel,
  style,
}: FilterChipProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const backgroundColor = selected ? theme.colors.accent : theme.colors.surfaceCard;
  const borderColor = selected ? theme.colors.accent : theme.colors.border;
  const foregroundColor = selected ? theme.colors.accentForeground : theme.colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          flexDirection: rowDirection,
          backgroundColor,
          borderColor,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs + 2,
          gap: theme.spacing.xs + 2,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {StartIcon ? (
        <StartIcon size={theme.sizing.iconSize.xs} color={foregroundColor} strokeWidth={2} />
      ) : null}

      <AppText
        variant="label"
        color={selected ? 'accentForeground' : 'textPrimary'}
        numberOfLines={1}
      >
        {label}
      </AppText>

      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={removeAccessibilityLabel ?? `Remove ${label}`}
          disabled={disabled}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={onRemove}
          style={styles.removeButton}
        >
          <X size={theme.sizing.iconSize.xs} color={foregroundColor} strokeWidth={2} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 34,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  removeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: -2,
  },
});
