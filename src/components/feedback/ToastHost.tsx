import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismissToast, type ToastTone } from '@/store/slices/ui-feedback.slice';

export function ToastHost() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.uiFeedback.activeToast);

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

  const toneColorMap: Record<ToastTone, string> = {
    info: theme.colors.info,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.error,
  };

  const accentColor = toneColorMap[toast.tone];

  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'info' ? Info : AlertCircle;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        {
          top: insets.top + theme.spacing.sm,
          paddingHorizontal: theme.spacing.lg,
        },
      ]}
    >
      <Animated.View
        entering={FadeInUp.duration(220)}
        exiting={FadeOutUp.duration(180)}
        style={[
          styles.toast,
          theme.elevation.lg,
          {
            flexDirection: rowDirection,
            backgroundColor: theme.colors.surfaceHigher,
            borderColor: accentColor,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <Icon size={theme.iconSizes.md} color={accentColor} />

        <View style={styles.textContainer}>
          {toast.title ? (
            <AppText variant="label" color="textPrimary">
              {toast.title}
            </AppText>
          ) : null}
          <AppText variant="bodySmall" color="textSecondary">
            {toast.message}
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          hitSlop={theme.dimensions.hitSlop}
          onPress={() => dispatch(dismissToast(toast.id))}
        >
          <X size={theme.iconSizes.sm} color={theme.colors.textMuted} />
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
    borderWidth: 1,
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
});
