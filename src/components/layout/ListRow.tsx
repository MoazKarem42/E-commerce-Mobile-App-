import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type ListRowVariant = 'menu' | 'keyValue';
export type ListRowValueTone = 'default' | 'muted' | 'success' | 'accent' | 'error';

export interface ListRowProps {
  variant?: ListRowVariant;
  title: string;
  subtitle?: string;
  value?: string;
  valueTone?: ListRowValueTone;
  leadingIcon?: LucideIcon;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  style?: StyleProp<ViewStyle>;
}

const VALUE_TONE_MAP: Record<ListRowValueTone, TextColorToken> = {
  default: 'textPrimary',
  muted: 'textMuted',
  success: 'success',
  accent: 'accentText',
  error: 'error',
};

export function ListRow({
  variant = 'menu',
  title,
  subtitle,
  value,
  valueTone = 'default',
  leadingIcon: LeadingIcon,
  trailing,
  showChevron,
  onPress,
  disabled = false,
  destructive = false,
  style,
}: ListRowProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();

  const shouldShowChevron = showChevron ?? (variant === 'menu' && Boolean(onPress));
  const titleColor: TextColorToken = disabled
    ? 'textDisabled'
    : destructive
      ? 'error'
      : variant === 'keyValue'
        ? 'textSecondary'
        : 'textPrimary';
  const iconColor = disabled
    ? theme.colors.textDisabled
    : destructive
      ? theme.colors.error
      : theme.colors.textSecondary;

  const content = (
    <View
      style={[
        styles.row,
        {
          minHeight: variant === 'menu' ? 48 : 44,
          paddingHorizontal: theme.spacing.cardPadding,
          paddingVertical: theme.spacing.md,
          gap: theme.spacing.md,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {LeadingIcon ? (
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: destructive ? theme.colors.errorSoft : theme.colors.surfaceControl,
              borderRadius: theme.radius.control,
            },
          ]}
        >
          <LeadingIcon size={theme.sizing.iconSize.md} color={iconColor} />
        </View>
      ) : null}

      <View style={[styles.textBlock, { gap: theme.spacing.xxs }]}>
        <AppText variant={variant === 'keyValue' ? 'body' : 'title'} color={titleColor}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySmall" color="textMuted">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {value ? (
        <AppText
          variant={variant === 'keyValue' ? 'price' : 'bodySmall'}
          color={VALUE_TONE_MAP[valueTone]}
          tabularNums={variant === 'keyValue'}
          numberOfLines={1}
        >
          {value}
        </AppText>
      ) : null}

      {trailing}

      {shouldShowChevron ? (
        <View style={iconMirrorStyle}>
          <ChevronRight size={theme.sizing.iconSize.md} color={theme.colors.textMuted} />
        </View>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${title}, ${value}` : title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: pressed ? theme.colors.surfaceControl : theme.colors.transparent,
        })}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  iconBox: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
});
