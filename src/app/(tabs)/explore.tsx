import React from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ScreenContainer } from '@/layouts/ScreenContainer';

export default function ExploreTabRoute() {
  const { t } = useTranslation();

  return (
    <ScreenContainer scroll={false}>
      <EmptyState title={t('placeholder.exploreTitle')} subtitle={t('placeholder.exploreBody')} />
    </ScreenContainer>
  );
}
