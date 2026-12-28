import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface ColorOption {
  id: string;
  label: string;
  colorHex?: string;
  disabled?: boolean;
}

export interface ColorSelectorProps {
  options: readonly ColorOption[];
  selectedId?: string;
  onSelect: (id: string) => void;
  title?: string;
  selectedLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function ColorSelector({
  options,
  selectedId,
  onSelect,
  title,
  selectedLabel,
  style,
}: ColorSelectorProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const resolvedSelectedLabel =
    selectedLabel ?? options.find((option) => option.id === selectedId)?.label;

  return (
    <View style={[styles.root, { gap: theme.spacing.sm }, style]}>
      {title || resolvedSelectedLabel ? (
        <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          {title ? (
            <AppText variant="title" color="textPrimary">
              {title}
            </AppText>
          ) : (
            <View />
          )}
          {resolvedSelectedLabel ? (
            <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
              {resolvedSelectedLabel}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View
        accessibilityRole="radiogroup"
        style={[
          styles.row,
          {
            flexDirection: rowDirection,
            gap: theme.spacing.sm,
          },
        ]}
      >
        {options.map((option) => {
          const isSelected = option.id === selectedId;
          const isDisabled = Boolean(option.disabled);

          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{
                selected: isSelected,
                checked: isSelected,
                disabled: isDisabled,
              }}
              disabled={isDisabled}
              hitSlop={styles.chipHitSlop}
              onPress={() => onSelect(option.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  flexDirection: rowDirection,
                  gap: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.radius.control,
                  borderWidth: theme.sizing.borderWidth,
                  backgroundColor: isSelected
                    ? theme.colors.surfaceControl
                    : theme.colors.surfaceCard,
                  borderColor: isSelected ? theme.colors.borderSelected : theme.colors.border,
                  opacity: isDisabled ? 0.45 : pressed ? 0.85 : 1,
                },
              ]}
            >
              {option.colorHex ? (
                <View
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: option.colorHex,
                      borderColor: theme.colors.borderStrong,
                      borderRadius: theme.radius.full,
                      borderWidth: theme.sizing.borderWidth,
                    },
                  ]}
                />
              ) : null}
              <AppText
                variant="label"
                color={isSelected ? 'textPrimary' : 'textSecondary'}
                strikethrough={isDisabled}
                numberOfLines={1}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chip: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipHitSlop: {
    top: 2,
    bottom: 2,
    left: 0,
    right: 0,
  },
  swatch: {
    width: 16,
    height: 16,
    flexShrink: 0,
  },
});
