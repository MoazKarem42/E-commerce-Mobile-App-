import type { AppLanguage, ThemeMode } from '@/types/common';

export const APP_CONSTANTS = {
  NAME: 'Mobile Ecommerce',
  DEFAULT_LANGUAGE: 'en' as AppLanguage,
  SUPPORTED_LANGUAGES: ['en', 'ar'] as const satisfies readonly AppLanguage[],
  DEFAULT_THEME_MODE: 'dark' as ThemeMode,
} as const;
