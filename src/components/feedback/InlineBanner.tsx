import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  type LucideIcon,
  X,
} from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export type InlineBannerTone = 'info' | 'success' | 'warning' | 'danger';

export interface InlineBannerProps {
  tone?: InlineBannerTone;
  title?: string;
  message: string;
  trailingText?: string;
  icon?: LucideIcon;
  onPress?: () => void;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function InlineBanner({
  tone = 'info',
  title,
  message,
  trailingText,
  icon,
  onPress,
  onDismiss,
  style,
}: InlineBannerProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const palette: Record<
    InlineBannerTone,
    {
      bg: string;
      border: string;
      iconColor: string;
      titleColor: TextColorToken;
      messageColor: TextColorToken;
      trailingColor: TextColorToken;
      defaultIcon: LucideIcon;
    }
  > = {
    info: {
      bg: theme.colors.surfaceCard,
      border: theme.colors.border,
      iconColor: theme.colors.info,
      titleColor: 'textPrimary',
      messageColor: 'textSecondary',
      trailingColor: 'accentText',
      defaultIcon: Info,
    },
    success: {
      bg: theme.colors.successSoft,
      border: theme.colors.successBorder,
      iconColor: theme.colors.successForeground,
      titleColor: 'successForeground',
      messageColor: 'successForeground',
      trailingColor: 'successForeground',
      defaultIcon: CheckCircle2,
    },
    warning: {
      bg: theme.colors.warningSoft,
      border: theme.colors.warningBorder,
      iconColor: theme.colors.warningForeground,
      titleColor: 'warningForeground',
      messageColor: 'warningForeground',
      trailingColor: 'warningForeground',
      defaultIcon: AlertTriangle,
    },
    danger: {
      bg: theme.colors.errorSoft,
      border: theme.colors.errorBorder,
      iconColor: theme.colors.errorForeground,
      titleColor: 'errorForeground',
      messageColor: 'errorForeground',
      trailingColor: 'errorForeground',
      defaultIcon: AlertCircle,
    },
  };

  const config = palette[tone];
  const IconComponent = icon ?? config.defaultIcon;

  const content = (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.card,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <IconComponent size={theme.sizing.iconSize.md} color={config.iconColor} />

      <View style={[styles.textBlock, { gap: theme.spacing.xxs }]}>
        {title ? (
          <AppText variant="label" color={config.titleColor}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodySmall" color={config.messageColor}>
          {message}
        </AppText>
      </View>

      {trailingText ? (
        <AppText variant="label" color={config.trailingColor}>
          {trailingText}
        </AppText>
      ) : null}

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          hitSlop={theme.sizing.hitSlop.lg}
          onPress={onDismiss}
          style={({ pressed }) => [styles.dismissButton, { opacity: pressed ? 0.65 : 1 }]}
        >
          <X size={theme.sizing.iconSize.sm} color={config.iconColor} />
        </Pressable>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    width: '100%',
  },
  textBlock: {
    flex: 1,
  },
  dismissButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 24,
    minHeight: 24,
  },
});
