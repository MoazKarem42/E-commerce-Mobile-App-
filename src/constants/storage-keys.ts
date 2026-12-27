/**
 * Sensitive keys stored ONLY in Expo SecureStore (iOS Keychain / Android Keystore).
 * Never store JWTs or credentials in AsyncStorage.
 */
export const SECURE_STORAGE_KEYS = {
  AUTH_TOKEN: 'mobile_ecommerce.auth.jwt',
} as const;

/**
 * Non-sensitive persistent user preferences stored in AsyncStorage.
 */
export const ASYNC_STORAGE_KEYS = {
  LANGUAGE: 'mobile_ecommerce.preferences.language',
  THEME_MODE: 'mobile_ecommerce.preferences.theme_mode',
} as const;
