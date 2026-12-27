import React from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ScreenContainer } from '@/layouts/ScreenContainer';

export default function CheckoutIndexRoute() {
  const { t } = useTranslation();

  return (
    <ScreenContainer scroll={false} edges={['left', 'right', 'bottom']}>
      <EmptyState
        title={t('placeholder.protectedRouteTitle')}
        subtitle={t('placeholder.protectedRouteBody')}
      />
    </ScreenContainer>
  );
}
