import type { TFunction } from 'i18next';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { type BadgeTone, StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import type { AdminContactMessageDto, AdminContactStatus } from '../types';

export interface AdminContactMessageRowProps {
  message: AdminContactMessageDto;
  formattedDate: string;
  onPress: (message: AdminContactMessageDto) => void;
}

const STATUS_TONE_MAP: Record<AdminContactStatus, BadgeTone> = {
  pending: 'warning',
  'in-progress': 'info',
  resolved: 'success',
};

export function getContactStatusLabel(status: AdminContactStatus, t: TFunction): string {
  switch (status) {
    case 'in-progress':
      return t('admin.content.contact.statusInProgress');
    case 'resolved':
      return t('admin.content.contact.statusResolved');
    default:
      return t('admin.content.contact.statusPending');
  }
}

export function AdminContactMessageRow({
  message,
  formattedDate,
  onPress,
}: AdminContactMessageRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const statusTone = STATUS_TONE_MAP[message.status] ?? 'warning';
  const statusLabel = getContactStatusLabel(message.status, t);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${message.name}, ${message.subject}`}
      onPress={() => onPress(message)}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <AppSurface variant="card" radius="card" padding="lg" style={styles.card}>
        <View style={{ gap: theme.spacing.xs }}>
          <View style={[styles.topRow, { gap: theme.spacing.sm }]}>
            <View style={[styles.senderGroup, { gap: theme.spacing.xs }]}>
              {!message.isRead ? (
                <View
                  style={[
                    styles.unreadDot,
                    {
                      width: ADMIN_CONTENT_LIMITS.UNREAD_DOT_SIZE,
                      height: ADMIN_CONTENT_LIMITS.UNREAD_DOT_SIZE,
                      borderRadius: theme.radius.pill,
                      backgroundColor: theme.colors.accentBrand,
                    },
                  ]}
                />
              ) : null}
              <AppText
                variant="title"
                color="textPrimary"
                weight={message.isRead ? 'medium' : 'semibold'}
                numberOfLines={1}
                style={styles.senderName}
              >
                {message.name}
              </AppText>
            </View>

            <View style={[styles.badgesRow, { gap: theme.spacing.xs }]}>
              {!message.isRead ? (
                <AppBadge
                  label={t('admin.content.contact.unreadBadge')}
                  tone="brandSubtle"
                  size="sm"
                />
              ) : null}
              <StatusBadge label={statusLabel} tone={statusTone} />
            </View>
          </View>

          <AppText variant="label" color="textPrimary" numberOfLines={1}>
            {message.subject}
          </AppText>

          <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
            {message.message}
          </AppText>

          <View
            style={[styles.bottomRow, { gap: theme.spacing.sm, paddingTop: theme.spacing.xxs }]}
          >
            <AppText
              variant="caption"
              color="textMuted"
              numberOfLines={1}
              style={[styles.emailText, styles.ltrText]}
            >
              {message.email}
            </AppText>
            <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
              {formattedDate}
            </AppText>
          </View>
        </View>
      </AppSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  senderGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  unreadDot: {
    flexShrink: 0,
  },
  senderName: {
    flexShrink: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emailText: {
    flex: 1,
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
