import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { LegalDocumentType, LegalSectionItem } from '@/features/content';
import { ROUTES } from '@/navigation/routes';

export function useAdminLegalReadOnlyScreen(documentType: LegalDocumentType) {
  const router = useRouter();
  const { t } = useTranslation();

  const title =
    documentType === 'privacy'
      ? t('admin.content.legal.privacyTitle')
      : t('admin.content.legal.termsTitle');

  const sections = useMemo<LegalSectionItem[]>(() => {
    if (documentType === 'privacy') {
      return [
        {
          key: 'collection',
          title: t('content.legal.privacySections.collection.title'),
          body: t('content.legal.privacySections.collection.body'),
        },
        {
          key: 'usage',
          title: t('content.legal.privacySections.usage.title'),
          body: t('content.legal.privacySections.usage.body'),
        },
        {
          key: 'security',
          title: t('content.legal.privacySections.security.title'),
          body: t('content.legal.privacySections.security.body'),
        },
        {
          key: 'rights',
          title: t('content.legal.privacySections.rights.title'),
          body: t('content.legal.privacySections.rights.body'),
        },
      ];
    }

    return [
      {
        key: 'orders',
        title: t('content.legal.termsSections.orders.title'),
        body: t('content.legal.termsSections.orders.body'),
      },
      {
        key: 'pricing',
        title: t('content.legal.termsSections.pricing.title'),
        body: t('content.legal.termsSections.pricing.body'),
      },
      {
        key: 'shipping',
        title: t('content.legal.termsSections.shipping.title'),
        body: t('content.legal.termsSections.shipping.body'),
      },
      {
        key: 'cancellations',
        title: t('content.legal.termsSections.cancellations.title'),
        body: t('content.legal.termsSections.cancellations.body'),
      },
      {
        key: 'warranty',
        title: t('content.legal.termsSections.warranty.title'),
        body: t('content.legal.termsSections.warranty.body'),
      },
    ];
  }, [documentType, t]);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const onOpenCustomerPage = useCallback(() => {
    router.push(documentType === 'privacy' ? ROUTES.PRIVACY_POLICY : ROUTES.TERMS_CONDITIONS);
  }, [documentType, router]);

  return {
    title,
    lastUpdated: t('content.legal.lastUpdated'),
    sections,
    handlers: {
      onBack,
      onOpenCustomerPage,
    },
  };
}
