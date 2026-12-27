import React from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ScreenContainer } from '@/layouts/ScreenContainer';

export default function CategoriesIndexRoute() {
  const { t } = useTranslation();

  return (
    <ScreenContainer scroll={false} edges={['left', 'right', 'bottom']}>
      <EmptyState title={t('common.emptyTitle')} subtitle={t('common.emptySubtitle')} />
    </ScreenContainer>
  );
}
