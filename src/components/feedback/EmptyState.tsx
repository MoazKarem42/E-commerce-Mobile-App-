import { Inbox, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export type EmptyStateLayout = 'open' | 'card';
export type EmptyStateTone = 'neutral' | 'brand' | 'danger' | 'warning' | 'success';

export interface EmptyStateProps {
  layout?: EmptyStateLayout;
  tone?: EmptyStateTone;
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description?: string;
  subtitle?: string;
  badgeLabel?: string;
  actionLabel?: string;
  actionVariant?: 'primary' | 'secondary';
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  layout = 'open',
  tone = 'neutral',
  icon,
  title,
  description,
  subtitle,
  badgeLabel,
  actionLabel,
  actionVariant,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  compact = false,
  style,
}: EmptyStateProps) {
  const { theme } = useAppTheme();

  const bodyText = description ?? subtitle;

  const toneStyles: Record<
    EmptyStateTone,
    { bg: string; border: string; iconColor: string; badgeText: TextColorToken }
  > = {
    neutral: {
      bg: theme.colors.surfaceControl,
      border: theme.colors.border,
      iconColor: theme.colors.textMuted,
      badgeText: 'textSecondary',
    },
    brand: {
      bg: theme.colors.accentSoft,
      border: theme.colors.accentBorder,
      iconColor: theme.colors.accentText,
      badgeText: 'accentText',
    },
    danger: {
      bg: theme.colors.errorSoft,
      border: theme.colors.errorBorder,
      iconColor: theme.colors.errorForeground,
      badgeText: 'errorForeground',
    },
    warning: {
      bg: theme.colors.warningSoft,
      border: theme.colors.warningBorder,
      iconColor: theme.colors.warningForeground,
      badgeText: 'warningForeground',
    },
    success: {
      bg: theme.colors.successSoft,
      border: theme.colors.successBorder,
      iconColor: theme.colors.successForeground,
      badgeText: 'successForeground',
    },
  };

  const palette = toneStyles[tone];
  const iconBoxSize = compact ? 44 : 56;
  const iconSize = compact ? theme.sizing.iconSize.lg : theme.sizing.iconSize.xxl;

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }
    if (icon && (typeof icon === 'function' || typeof icon === 'object')) {
      const IconComponent = icon as LucideIcon;
      return <IconComponent size={iconSize} color={palette.iconColor} />;
    }
    return <Inbox size={iconSize} color={palette.iconColor} />;
  };

  return (
    <View
      style={[
        styles.container,
        layout === 'card' && {
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.card,
        },
        {
          padding: compact ? theme.spacing.lg : theme.spacing.xxl,
          gap: compact ? theme.spacing.sm : theme.spacing.md,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            width: iconBoxSize,
            height: iconBoxSize,
            backgroundColor: palette.bg,
            borderColor: palette.border,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        {renderIcon()}
      </View>

      {badgeLabel ? (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: palette.bg,
              borderColor: palette.border,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xxs,
            },
          ]}
        >
          <AppText variant="overline" color={palette.badgeText} align="center">
            {badgeLabel}
          </AppText>
        </View>
      ) : null}

      <View style={[styles.textBlock, { gap: theme.spacing.xs }]}>
        <AppText variant={compact ? 'title' : 'subheading'} color="textPrimary" align="center">
          {title}
        </AppText>

        {bodyText ? (
          <AppText variant="bodySmall" color="textSecondary" align="center">
            {bodyText}
          </AppText>
        ) : null}
      </View>

      {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
        <View
          style={[
            styles.actions,
            {
              gap: theme.spacing.sm,
              marginTop: compact ? theme.spacing.xxs : theme.spacing.xs,
            },
          ]}
        >
          {actionLabel && onAction ? (
            <AppButton
              label={actionLabel}
              variant={actionVariant ?? (tone === 'brand' ? 'primary' : 'secondary')}
              size={compact ? 'sm' : 'md'}
              onPress={onAction}
            />
          ) : null}
          {secondaryActionLabel && onSecondaryAction ? (
            <AppButton
              label={secondaryActionLabel}
              variant="ghost"
              size={compact ? 'sm' : 'md'}
              onPress={onSecondaryAction}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconCircle: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    borderWidth: 1,
  },
  textBlock: {
    alignItems: 'center',
    maxWidth: 320,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
