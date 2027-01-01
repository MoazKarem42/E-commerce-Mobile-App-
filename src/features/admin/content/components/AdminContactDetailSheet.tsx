import { Trash2, UserCheck } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSwitch } from '@/components/forms/AppSwitch';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { SegmentedControl, type SegmentedOption } from '@/components/forms/SegmentedControl';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import type { AdminContactMessageDto, AdminContactStatus } from '../types';

export interface AdminContactDetailSheetProps {
  visible: boolean;
  contact: AdminContactMessageDto | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  status: AdminContactStatus;
  isRead: boolean;
  reply: string;
  sheetError: string | null;
  isSaving: boolean;
  isDeleting: boolean;
  formattedDate: string;
  onClose: () => void;
  onRetry: () => void;
  onStatusChange: (status: AdminContactStatus) => void;
  onIsReadChange: (isRead: boolean) => void;
  onReplyChange: (reply: string) => void;
  onClearError: () => void;
  onSave: () => void;
  onRequestDelete: (contact: AdminContactMessageDto) => void;
}

function ContactDetailSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.md }}
    >
      <Skeleton width="40%" height={theme.spacing.sm + theme.spacing.xs} radius="xs" />
      <Skeleton width="100%" height={theme.spacing.xxxl + theme.spacing.xl} radius="card" />
      <AppDivider />
      <Skeleton width="30%" height={theme.spacing.sm + theme.spacing.xs} radius="xs" />
      <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="control" />
      <Skeleton width="100%" height={theme.sizing.minTouchTarget} radius="control" />
      <Skeleton
        width="100%"
        height={ADMIN_CONTENT_LIMITS.REPLY_TEXT_AREA_MIN_HEIGHT}
        radius="input"
      />
    </View>
  );
}

export function AdminContactDetailSheet({
  visible,
  contact,
  isLoading,
  isError,
  error,
  status,
  isRead,
  reply,
  sheetError,
  isSaving,
  isDeleting,
  formattedDate,
  onClose,
  onRetry,
  onStatusChange,
  onIsReadChange,
  onReplyChange,
  onClearError,
  onSave,
  onRequestDelete,
}: AdminContactDetailSheetProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const statusOptions = useMemo<readonly SegmentedOption<AdminContactStatus>[]>(
    () => [
      { value: 'pending', label: t('admin.content.contact.statusPending') },
      { value: 'in-progress', label: t('admin.content.contact.statusInProgress') },
      { value: 'resolved', label: t('admin.content.contact.statusResolved') },
    ],
    [t],
  );

  const isLinkedAccount = Boolean(contact?.user);
  const busy = isSaving || isDeleting;

  const footer =
    contact && !isLoading ? (
      <AppButton
        label={
          isSaving
            ? t('admin.content.contact.savingChanges')
            : t('admin.content.contact.saveChanges')
        }
        variant="primary"
        size="lg"
        fullWidth
        loading={isSaving}
        disabled={isDeleting}
        onPress={onSave}
      />
    ) : undefined;

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={t('admin.content.contact.detailTitle')}
      snapPoints={['88%']}
      footer={footer}
    >
      {isLoading ? (
        <ContactDetailSkeleton />
      ) : isError && !contact ? (
        <ErrorState
          error={error}
          title={t('admin.errors.loadFailed')}
          retryLabel={t('admin.common.retry')}
          onRetry={onRetry}
        />
      ) : contact ? (
        <View style={{ gap: theme.spacing.md }}>
          {sheetError ? (
            <InlineBanner tone="danger" message={sheetError} onDismiss={onClearError} />
          ) : null}

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="overline" color="textMuted">
              {t('admin.content.contact.senderInfo')}
            </AppText>
            <AppSurface variant="elevated" radius="card" padding="md">
              <View style={{ gap: theme.spacing.sm }}>
                <View style={styles.fieldRow}>
                  <AppText variant="caption" color="textMuted">
                    {t('admin.content.contact.nameLabel')}
                  </AppText>
                  <AppText variant="body" color="textPrimary" weight="semibold">
                    {contact.name}
                  </AppText>
                </View>

                <View style={styles.fieldRow}>
                  <AppText variant="caption" color="textMuted">
                    {t('admin.content.contact.emailLabel')}
                  </AppText>
                  <AppText variant="bodySmall" color="textPrimary" style={styles.ltrText}>
                    {contact.email}
                  </AppText>
                </View>

                {contact.phone ? (
                  <View style={styles.fieldRow}>
                    <AppText variant="caption" color="textMuted">
                      {t('admin.content.contact.phoneLabel')}
                    </AppText>
                    <AppText
                      variant="bodySmall"
                      color="textPrimary"
                      tabularNums
                      style={styles.ltrText}
                    >
                      {contact.phone}
                    </AppText>
                  </View>
                ) : null}

                <View style={styles.fieldRow}>
                  <AppText variant="caption" color="textMuted">
                    {t('admin.content.contact.dateLabel')}
                  </AppText>
                  <AppText variant="bodySmall" color="textSecondary" tabularNums>
                    {formattedDate}
                  </AppText>
                </View>

                {isLinkedAccount ? (
                  <AppBadge
                    icon={UserCheck}
                    label={t('admin.content.contact.linkedAccount')}
                    tone="info"
                    size="sm"
                  />
                ) : null}
              </View>
            </AppSurface>
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.content.contact.subjectLabel')}
            </AppText>
            <AppText variant="title" color="textPrimary">
              {contact.subject}
            </AppText>
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.content.contact.messageLabel')}
            </AppText>
            <AppText variant="body" color="textSecondary">
              {contact.message}
            </AppText>
          </View>

          <AppDivider />

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="label" color="textPrimary">
              {t('admin.content.contact.statusLabel')}
            </AppText>
            <SegmentedControl
              options={statusOptions}
              value={status}
              onChange={onStatusChange}
              disabled={busy}
            />
          </View>

          <AppSwitch
            label={t('admin.content.contact.markAsReadLabel')}
            value={isRead}
            onValueChange={onIsReadChange}
            disabled={busy}
          />

          <AppTextArea
            label={t('admin.content.contact.replyLabel')}
            placeholder={t('admin.content.contact.replyPlaceholder')}
            value={reply}
            onChangeText={onReplyChange}
            minHeight={ADMIN_CONTENT_LIMITS.REPLY_TEXT_AREA_MIN_HEIGHT}
            editable={!busy}
          />

          <AppDivider style={{ marginTop: theme.spacing.sm }} />

          <AppButton
            label={t('admin.content.contact.deleteMessage')}
            variant="destructive"
            size="md"
            fullWidth
            disabled={busy}
            startIcon={
              <Trash2 size={theme.sizing.iconSize.sm} color={theme.colors.errorForeground} />
            }
            onPress={() => onRequestDelete(contact)}
          />
        </View>
      ) : null}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
