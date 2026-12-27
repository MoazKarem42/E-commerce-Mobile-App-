import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api/api-error';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({ error, onRetry, retryLabel }: ErrorStateProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const normalized = normalizeApiError(error);
  const localizedMessage = t(getApiErrorTranslationKey(normalized) as never);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.errorSoft,
          borderColor: theme.colors.error,
          borderRadius: theme.radius.md,
          padding: theme.spacing.lg,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.header}>
        <AlertTriangle size={theme.iconSizes.md} color={theme.colors.error} />
        <StatusBadge label={normalized.code} tone="error" />
      </View>

      <AppText variant="bodySmall" color="textPrimary">
        {localizedMessage}
      </AppText>

      {normalized.message && normalized.message !== localizedMessage ? (
        <AppText variant="caption" color="textSecondary">
          {normalized.message}
        </AppText>
      ) : null}

      {onRetry ? (
        <View style={{ marginTop: theme.spacing.xs }}>
          <AppButton
            label={retryLabel ?? t('common.retry')}
            variant="outline"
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
    gap: 8,
  },
});
