import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/navigation/routes';

import type { LegalDocumentType, LegalSectionItem } from '../types';

export function useLegalDocumentScreen(type: LegalDocumentType) {
  const router = useRouter();
  const { t } = useTranslation();

  const title =
    type === 'privacy' ? t('content.legal.privacyTitle') : t('content.legal.termsTitle');

  const sections = useMemo<LegalSectionItem[]>(() => {
    if (type === 'privacy') {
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
  }, [t, type]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleContactSupport = useCallback(() => {
    router.push(ROUTES.CONTACT_SUPPORT);
  }, [router]);

  return {
    title,
    lastUpdated: t('content.legal.lastUpdated'),
    sections,
    questionsFooter: t('content.legal.questionsFooter'),
    contactUsCta: t('content.legal.contactUsCta'),
    handlers: {
      handleBack,
      handleContactSupport,
    },
  };
}
