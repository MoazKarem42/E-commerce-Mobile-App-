import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api/api-error';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface ErrorStateProps {
  error?: unknown;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ErrorState({
  error,
  title,
  description,
  onRetry,
  retryLabel,
  compact = false,
  style,
}: ErrorStateProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const normalized = error !== undefined ? normalizeApiError(error) : null;
  const resolvedTitle =
    title ??
    (normalized ? t(getApiErrorTranslationKey(normalized) as never) : t('errors.unexpectedTitle'));
  const resolvedDescription =
    description ??
    (normalized && normalized.message && normalized.message !== resolvedTitle
      ? normalized.message
      : undefined);

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.errorSoft,
          borderColor: theme.colors.errorBorder,
          borderRadius: theme.radius.card,
          padding: compact ? theme.spacing.cardPaddingCompact : theme.spacing.cardPadding,
          gap: compact ? theme.spacing.xs : theme.spacing.sm,
        },
        style,
      ]}
    >
      <View style={[styles.header, { gap: theme.spacing.sm }]}>
        <AlertTriangle size={theme.sizing.iconSize.md} color={theme.colors.errorForeground} />
        {normalized?.code ? (
          <View
            style={[
              styles.codeBadge,
              {
                borderColor: theme.colors.errorBorder,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xxs,
              },
            ]}
          >
            <AppText variant="overline" color="errorForeground">
              {normalized.code}
            </AppText>
          </View>
        ) : null}
      </View>

      <AppText variant={compact ? 'bodySmall' : 'title'} color="textPrimary">
        {resolvedTitle}
      </AppText>

      {resolvedDescription ? (
        <AppText variant="bodySmall" color="errorForeground">
          {resolvedDescription}
        </AppText>
      ) : null}

      {onRetry ? (
        <View style={[styles.actionRow, { marginTop: theme.spacing.xs }]}>
          <AppButton
            label={retryLabel ?? t('common.retry')}
            variant="secondary"
            size="sm"
            onPress={onRetry}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeBadge: {
    borderWidth: 1,
  },
  actionRow: {
    alignItems: 'flex-start',
  },
});
