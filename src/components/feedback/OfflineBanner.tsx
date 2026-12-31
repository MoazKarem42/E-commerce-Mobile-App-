import { WifiOff } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export interface OfflineBannerProps {
  visible?: boolean;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  includeSafeAreaTop?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function OfflineBanner({
  visible,
  message,
  onRetry,
  retryLabel,
  includeSafeAreaTop = false,
  style,
}: OfflineBannerProps) {
  const { theme } = useAppTheme();
  const { direction, rowDirection } = useDirection();
  const { isOnline } = useNetworkStatus();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const shouldShow = visible ?? !isOnline;
  if (!shouldShow) {
    return null;
  }

  const topPadding = includeSafeAreaTop ? insets.top + theme.spacing.sm : theme.spacing.sm;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          direction,
          flexDirection: rowDirection,
          backgroundColor: theme.colors.warningSoft,
          borderBottomColor: theme.colors.warningBorder,
          borderBottomWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: topPadding,
          paddingBottom: theme.spacing.sm,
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
          style={({ pressed }) => [
            styles.retryButton,
            {
              paddingHorizontal: theme.spacing.xs,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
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
    alignItems: 'center',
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
  },
});
