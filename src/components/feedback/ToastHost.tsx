import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismissToast, type ToastMessage, type ToastTone } from '@/store/slices/ui-feedback.slice';

type ToastWithAction = ToastMessage & {
  actionLabel?: string;
  onAction?: () => void;
};

export function ToastHost() {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.uiFeedback.activeToast) as ToastWithAction | null;

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => {
      dispatch(dismissToast(toast.id));
    }, toast.durationMs ?? 3500);

    return () => {
      clearTimeout(timer);
    };
  }, [dispatch, toast]);

  if (!toast) {
    return null;
  }

  const toneConfig: Record<ToastTone, { border: string; iconBg: string; iconColor: string }> = {
    info: {
      border: theme.colors.infoBorder,
      iconBg: theme.colors.infoSoft,
      iconColor: theme.colors.infoForeground,
    },
    success: {
      border: theme.colors.successBorder,
      iconBg: theme.colors.successSoft,
      iconColor: theme.colors.successForeground,
    },
    warning: {
      border: theme.colors.warningBorder,
      iconBg: theme.colors.warningSoft,
      iconColor: theme.colors.warningForeground,
    },
    error: {
      border: theme.colors.errorBorder,
      iconBg: theme.colors.errorSoft,
      iconColor: theme.colors.errorForeground,
    },
  };

  const palette = toneConfig[toast.tone];
  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
        ? AlertTriangle
        : toast.tone === 'info'
          ? Info
          : AlertCircle;

  const handleDismiss = () => {
    dispatch(dismissToast(toast.id));
  };

  const handleAction = () => {
    toast.onAction?.();
    dispatch(dismissToast(toast.id));
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        {
          top: insets.top + theme.spacing.sm,
          paddingHorizontal: theme.spacing.screenPadding,
          direction,
        },
      ]}
    >
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        entering={FadeInUp.duration(theme.motion.durations.standard)}
        exiting={FadeOutUp.duration(theme.motion.durations.feedback)}
        style={[
          styles.toast,
          theme.elevation.lg,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: palette.border,
            borderWidth: theme.sizing.borderWidth,
            borderRadius: theme.radius.card,
            padding: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: palette.iconBg,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Icon size={theme.sizing.iconSize.sm} color={palette.iconColor} />
        </View>

        <View style={[styles.textContainer, { gap: theme.spacing.xxs }]}>
          {toast.title ? (
            <AppText variant="label" color="textPrimary">
              {toast.title}
            </AppText>
          ) : null}
          <AppText variant="bodySmall" color="textSecondary">
            {toast.message}
          </AppText>
        </View>

        {toast.actionLabel && toast.onAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={toast.actionLabel}
            hitSlop={theme.sizing.hitSlop.md}
            onPress={handleAction}
            style={({ pressed }) => [
              styles.actionButton,
              { paddingHorizontal: theme.spacing.sm, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <AppText variant="label" color="accentText">
              {toast.actionLabel}
            </AppText>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          hitSlop={theme.sizing.hitSlop.lg}
          onPress={handleDismiss}
          style={({ pressed }) => [styles.dismissButton, { opacity: pressed ? 0.65 : 1 }]}
        >
          <X size={theme.sizing.iconSize.sm} color={theme.colors.textMuted} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
  },
  iconBadge: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 32,
  },
  dismissButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 28,
    minHeight: 28,
  },
});
