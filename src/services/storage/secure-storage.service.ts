import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * In-memory fallback used ONLY on Web where native Keychain/Keystore is unavailable.
 * We intentionally do NOT fall back to AsyncStorage or localStorage for sensitive tokens.
 */
const webMemoryFallback = new Map<string, string>();

export const secureStorageService = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return webMemoryFallback.get(key) ?? null;
    }

    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      webMemoryFallback.set(key, value);
      return;
    }

    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },

  async deleteItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      webMemoryFallback.delete(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  },
};
