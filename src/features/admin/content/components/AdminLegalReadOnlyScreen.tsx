import { ExternalLink } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { InlineBanner } from '@/components/feedback/InlineBanner';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminHeader } from '@/features/admin/shared';
import type { LegalDocumentType } from '@/features/content';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminLegalReadOnlyScreen } from '../hooks';

export interface AdminLegalReadOnlyScreenProps {
  documentType: LegalDocumentType;
}

export function AdminLegalReadOnlyScreen({ documentType }: AdminLegalReadOnlyScreenProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { title, lastUpdated, sections, handlers } = useAdminLegalReadOnlyScreen(documentType);

  return (
    <ScreenContainer
      scroll
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={{ gap: 0 }}
      stickyFooter={
        <StickyActionBar includeSafeAreaBottom={false}>
          <AppButton
            label={t('admin.content.legal.openCustomerView')}
            variant="secondary"
            size="lg"
            fullWidth
            startIcon={
              <ExternalLink size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />
            }
            onPress={handlers.onOpenCustomerPage}
          />
        </StickyActionBar>
      }
    >
      <AdminHeader
        variant="subpage"
        title={title}
        onBackPress={handlers.onBack}
        rightSlot={<StatusBadge label={t('admin.content.hub.readOnlyBadge')} tone="neutral" />}
      />

      <View
        style={[
          styles.body,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.lg,
          },
        ]}
      >
        <InlineBanner tone="info" message={t('admin.content.legal.readOnlyBanner')} />

        <View style={{ gap: theme.spacing.xs }}>
          <AppText variant="overline" color="textMuted">
            {t('admin.content.legal.previewSectionTitle')}
          </AppText>
          <AppText variant="caption" color="textSecondary" tabularNums>
            {lastUpdated}
          </AppText>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          {sections.map((section) => (
            <AppSurface
              key={section.key}
              variant="card"
              radius="card"
              padding="lg"
              style={styles.card}
            >
              <View style={{ gap: theme.spacing.xs }}>
                <AppText variant="title" color="textPrimary">
                  {section.title}
                </AppText>
                <AppText variant="body" color="textSecondary">
                  {section.body}
                </AppText>
              </View>
            </AppSurface>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: {
    width: '100%',
  },
  card: {
    width: '100%',
  },
});
