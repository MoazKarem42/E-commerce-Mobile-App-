import { WifiOff } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export interface OfflineBannerProps {
  visible?: boolean;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function OfflineBanner({
  visible,
  message,
  onRetry,
  retryLabel,
  style,
}: OfflineBannerProps) {
  const { theme } = useAppTheme();
  const { isConnected } = useNetworkStatus();
  const { t } = useTranslation();

  const shouldShow = visible ?? !isConnected;
  if (!shouldShow) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.warningSoft,
          borderBottomColor: theme.colors.warningBorder,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingVertical: theme.spacing.sm,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <WifiOff size={theme.sizing.iconSize.sm} color={theme.colors.warningForeground} />
      <AppText variant="caption" color="warningForeground" style={styles.message}>
        {message ?? t('common.offlineBanner')}
      </AppText>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel ?? t('common.retry')}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={onRetry}
          style={({ pressed }) => [styles.retryButton, { opacity: pressed ? 0.7 : 1 }]}
        >
          <AppText variant="label" color="warningForeground">
            {retryLabel ?? t('common.retry')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    minHeight: 40,
    width: '100%',
  },
  message: {
    flex: 1,
  },
  retryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
    paddingHorizontal: 4,
  },
});
