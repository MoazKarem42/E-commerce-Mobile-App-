import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';

export default function ProfileTabRoute() {
  const { t } = useTranslation();

  return (
    <ScreenContainer scroll={false}>
      <EmptyState
        title={t('placeholder.profileTitle')}
        subtitle={t('placeholder.profileBody')}
        actionLabel={t('demo.openAuth')}
        onAction={() => router.push(ROUTES.AUTH_LOGIN)}
      />
    </ScreenContainer>
  );
}
