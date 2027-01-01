import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface ResendCodeTimerProps {
  expirySeconds?: number;
  cooldownSeconds?: number;
  onResend: () => Promise<void> | void;
  isResending?: boolean;
  resetKey?: number;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function ResendCodeTimer({
  expirySeconds = 600,
  cooldownSeconds = 60,
  onResend,
  isResending = false,
  resetKey = 0,
}: ResendCodeTimerProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const expiryDeadlineRef = useRef(0);
  const cooldownDeadlineRef = useRef(0);
  const [expiryLeft, setExpiryLeft] = useState(expirySeconds);
  const [cooldownLeft, setCooldownLeft] = useState(cooldownSeconds);

  const syncTimers = useCallback(() => {
    const now = Date.now();
    setExpiryLeft(Math.max(0, Math.ceil((expiryDeadlineRef.current - now) / 1000)));
    setCooldownLeft(Math.max(0, Math.ceil((cooldownDeadlineRef.current - now) / 1000)));
  }, []);

  const resetDeadlines = useCallback(() => {
    const now = Date.now();
    expiryDeadlineRef.current = now + expirySeconds * 1000;
    cooldownDeadlineRef.current = now + cooldownSeconds * 1000;
    setExpiryLeft(expirySeconds);
    setCooldownLeft(cooldownSeconds);
  }, [cooldownSeconds, expirySeconds]);

  useEffect(() => {
    const now = Date.now();
    expiryDeadlineRef.current = now + expirySeconds * 1000;
    cooldownDeadlineRef.current = now + cooldownSeconds * 1000;
    const immediate = setTimeout(syncTimers, 0);
    const interval = setInterval(syncTimers, 1000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncTimers();
      }
    });

    return () => {
      clearTimeout(immediate);
      clearInterval(interval);
      subscription.remove();
    };
  }, [cooldownSeconds, expirySeconds, resetKey, syncTimers]);

  const handleResend = async () => {
    if (cooldownLeft > 0 || isResending) {
      return;
    }
    try {
      await onResend();
      resetDeadlines();
    } catch {
      // Keep current deadlines when resend fails so caller can display the error.
    }
  };

  const isExpired = expiryLeft <= 0;
  const isActionDisabled = cooldownLeft > 0 || isResending;
  const formattedExpiry = `\u2066${formatCountdown(expiryLeft)}\u2069`;
  const formattedCooldown = `\u2066${formatCountdown(cooldownLeft)}\u2069`;

  const actionLabel = isResending
    ? t('auth.otp.resending')
    : cooldownLeft > 0
      ? t('auth.otp.resendIn', { time: formattedCooldown })
      : t('auth.otp.resendCode');

  return (
    <AppCard variant="surface" padding="md" bordered>
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <AppText
          variant="bodySmall"
          color={isExpired ? 'error' : 'textSecondary'}
          tabularNums
          style={styles.timerText}
        >
          {isExpired
            ? t('auth.otp.codeExpired')
            : t('auth.otp.codeValidFor', { time: formattedExpiry })}
        </AppText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: isActionDisabled, busy: isResending }}
          disabled={isActionDisabled}
          hitSlop={theme.sizing.hitSlop.lg}
          onPress={() => {
            void handleResend();
          }}
          style={({ pressed }) => [
            styles.actionButton,
            {
              minHeight: theme.sizing.minTouchTarget,
              opacity: pressed && !isActionDisabled ? 0.7 : 1,
            },
          ]}
        >
          <AppText
            variant={isActionDisabled ? 'bodySmall' : 'button'}
            color={isActionDisabled ? 'textMuted' : 'accentText'}
            tabularNums
            numberOfLines={1}
          >
            {actionLabel}
          </AppText>
        </Pressable>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  timerText: {
    flexShrink: 1,
  },
  actionButton: {
    flexShrink: 0,
    justifyContent: 'center',
  },
});
