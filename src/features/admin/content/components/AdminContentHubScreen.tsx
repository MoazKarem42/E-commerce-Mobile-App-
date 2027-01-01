import { FileText, HelpCircle, Inbox, Info, ShieldCheck } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminContentHubScreen } from '../hooks';

export function AdminContentHubScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { handlers } = useAdminContentHubScreen();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.content.hub.title')}
        onBackPress={handlers.onBack}
      />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.body,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.section,
          },
        ]}
      >
        <AppText variant="bodySmall" color="textSecondary">
          {t('admin.content.hub.subtitle')}
        </AppText>

        <ListGroup title={t('admin.content.hub.editableSection')}>
          <ListRow
            variant="menu"
            leadingIcon={HelpCircle}
            title={t('admin.content.hub.faqsTitle')}
            subtitle={t('admin.content.hub.faqsSubtitle')}
            onPress={handlers.onOpenFaqs}
          />
          <ListRow
            variant="menu"
            leadingIcon={Info}
            title={t('admin.content.hub.aboutTitle')}
            subtitle={t('admin.content.hub.aboutSubtitle')}
            onPress={handlers.onOpenAbout}
          />
          <ListRow
            variant="menu"
            leadingIcon={Inbox}
            title={t('admin.content.hub.contactTitle')}
            subtitle={t('admin.content.hub.contactSubtitle')}
            onPress={handlers.onOpenContact}
          />
        </ListGroup>

        <ListGroup title={t('admin.content.hub.legalSection')}>
          <ListRow
            variant="menu"
            leadingIcon={FileText}
            title={t('admin.content.hub.termsTitle')}
            subtitle={t('admin.content.hub.termsSubtitle')}
            trailing={<StatusBadge label={t('admin.content.hub.readOnlyBadge')} tone="neutral" />}
            onPress={handlers.onOpenTerms}
          />
          <ListRow
            variant="menu"
            leadingIcon={ShieldCheck}
            title={t('admin.content.hub.privacyTitle')}
            subtitle={t('admin.content.hub.privacySubtitle')}
            trailing={<StatusBadge label={t('admin.content.hub.readOnlyBadge')} tone="neutral" />}
            onPress={handlers.onOpenPrivacy}
          />
        </ListGroup>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
    width: '100%',
  },
});
