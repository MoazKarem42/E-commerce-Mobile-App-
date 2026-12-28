import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type ConfirmationDialogTone = 'default' | 'danger';

export interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  description?: string;
  tone?: ConfirmationDialogTone;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  visible,
  title,
  description,
  tone = 'default',
  cancelLabel,
  confirmLabel,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { t } = useTranslation();

  const isDanger = tone === 'danger' || destructive;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!loading) {
          onCancel();
        }
      }}
    >
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: theme.colors.overlay,
            padding: theme.spacing.xl,
            direction,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (!loading) {
              onCancel();
            }
          }}
        />

        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            theme.elevation.floating,
            {
              backgroundColor: theme.colors.surfaceCard,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.dialog,
              padding: theme.spacing.xl,
              gap: theme.spacing.md,
            },
          ]}
        >
          {isDanger ? (
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: theme.colors.errorSoft,
                  borderColor: theme.colors.errorBorder,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <AlertTriangle size={theme.sizing.iconSize.lg} color={theme.colors.errorForeground} />
            </View>
          ) : null}

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="sectionTitle" color="textPrimary">
              {title}
            </AppText>
            {description ? (
              <AppText variant="body" color="textSecondary">
                {description}
              </AppText>
            ) : null}
          </View>

          <View
            style={[
              styles.actions,
              {
                gap: theme.spacing.sm,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            <View style={styles.actionItem}>
              <AppButton
                label={cancelLabel ?? t('common.cancel')}
                variant="secondary"
                size="md"
                disabled={loading}
                onPress={onCancel}
                fullWidth
              />
            </View>
            <View style={styles.actionItem}>
              <AppButton
                label={confirmLabel ?? t('common.confirm')}
                variant="primary"
                size="md"
                loading={loading}
                onPress={onConfirm}
                fullWidth
                style={isDanger ? { backgroundColor: theme.colors.error } : undefined}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionItem: {
    flex: 1,
  },
});
