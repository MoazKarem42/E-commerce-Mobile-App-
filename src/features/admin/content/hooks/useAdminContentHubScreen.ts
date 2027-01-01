import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { ROUTES } from '@/navigation/routes';

export function useAdminContentHubScreen() {
  const router = useRouter();

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN);
  }, [router]);

  const onOpenFaqs = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT_FAQS);
  }, [router]);

  const onOpenAbout = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT_ABOUT);
  }, [router]);

  const onOpenContact = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT_CONTACT);
  }, [router]);

  const onOpenTerms = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT_TERMS);
  }, [router]);

  const onOpenPrivacy = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT_PRIVACY);
  }, [router]);

  return {
    handlers: {
      onBack,
      onOpenFaqs,
      onOpenAbout,
      onOpenContact,
      onOpenTerms,
      onOpenPrivacy,
    },
  };
}
