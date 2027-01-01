import { Save, Trash2 } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { translateAdminValidationMessage } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import type { AdminAboutDraft } from '../types';

export interface AdminAboutSectionCardProps {
  draft: AdminAboutDraft;
  index: number;
  isSaving: boolean;
  disabled: boolean;
  onFieldChange: (localKey: string, field: 'title' | 'description', value: string) => void;
  onSave: (localKey: string) => void;
  onDelete: (draft: AdminAboutDraft) => void;
}

export function AdminAboutSectionCard({
  draft,
  index,
  isSaving,
  disabled,
  onFieldChange,
  onSave,
  onDelete,
}: AdminAboutSectionCardProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const saveLabel = isSaving
    ? t('admin.content.about.actions.savingSection')
    : t('admin.content.about.actions.saveSection');

  return (
    <AppCard variant="surface" padding="lg" bordered>
      <View style={{ gap: theme.spacing.formGap }}>
        <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
          <AppText variant="title" color="textPrimary" style={styles.sectionTitle}>
            {t('admin.content.about.sectionLabel', { index: index + 1 })}
          </AppText>
          <IconButton
            icon={Trash2}
            variant="surface"
            size="sm"
            accessibilityLabel={t('admin.common.delete')}
            disabled={disabled}
            onPress={() => onDelete(draft)}
          />
        </View>

        <AppInput
          label={t('admin.content.about.fields.title')}
          labelColor="textPrimary"
          required
          placeholder={t('admin.content.about.fields.titlePlaceholder')}
          value={draft.title}
          onChangeText={(text) => onFieldChange(draft.localKey, 'title', text)}
          maxLength={ADMIN_CONTENT_LIMITS.ABOUT_TITLE_MAX}
          editable={!disabled}
          error={translateAdminValidationMessage(draft.titleError, t)}
        />

        <AppTextArea
          label={t('admin.content.about.fields.description')}
          required
          placeholder={t('admin.content.about.fields.descriptionPlaceholder')}
          value={draft.description}
          onChangeText={(text) => onFieldChange(draft.localKey, 'description', text)}
          minHeight={ADMIN_CONTENT_LIMITS.ABOUT_TEXT_AREA_MIN_HEIGHT}
          maxLength={ADMIN_CONTENT_LIMITS.ABOUT_DESCRIPTION_MAX}
          editable={!disabled}
          error={translateAdminValidationMessage(draft.descriptionError, t)}
        />

        <AppButton
          label={saveLabel}
          variant="secondary"
          size="md"
          fullWidth
          loading={isSaving}
          disabled={disabled || (!draft.isDirty && Boolean(draft._id))}
          startIcon={<Save size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />}
          onPress={() => onSave(draft.localKey)}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    flex: 1,
  },
});
