import { FileText, SlidersHorizontal, Store } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { AppText } from '@/components/ui/AppText';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminSettingsHubScreen } from '../hooks';

export function AdminSettingsHubScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { appPreferencesSummary, handlers } = useAdminSettingsHubScreen();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.settings.hub.title')}
        onBackPress={handlers.onBack}
      />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          gap: theme.spacing.section,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
        }}
      >
        <ListGroup title={t('admin.settings.hub.storeSection')}>
          <ListRow
            variant="menu"
            leadingIcon={Store}
            title={t('admin.settings.hub.storeTitle')}
            subtitle={t('admin.settings.hub.storeSubtitle')}
            onPress={handlers.onOpenStoreSettings}
          />
        </ListGroup>

        <ListGroup title={t('admin.settings.hub.contentSection')}>
          <ListRow
            variant="menu"
            leadingIcon={FileText}
            title={t('admin.settings.hub.contentTitle')}
            subtitle={t('admin.settings.hub.contentSubtitle')}
            onPress={handlers.onOpenContentHub}
          />
        </ListGroup>

        <ListGroup title={t('admin.settings.hub.appSection')}>
          <ListRow
            variant="menu"
            leadingIcon={SlidersHorizontal}
            title={t('admin.settings.hub.appTitle')}
            subtitle={t('admin.settings.hub.appSubtitle')}
            trailing={
              <View style={styles.summaryWrapper}>
                <AppText variant="bodySmall" color="textMuted" numberOfLines={1}>
                  {appPreferencesSummary}
                </AppText>
              </View>
            }
            onPress={handlers.onOpenAppSettings}
          />
        </ListGroup>

        <ListGroup title={t('admin.settings.hub.quickNavSection')}>
          <ListRow
            variant="menu"
            leadingIcon={Store}
            title={t('admin.settings.hub.returnToStore')}
            onPress={handlers.onReturnToStore}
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
  summaryWrapper: {
    flexShrink: 1,
  },
});
