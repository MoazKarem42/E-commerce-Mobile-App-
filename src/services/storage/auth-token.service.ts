import { SECURE_STORAGE_KEYS } from '@/constants/storage-keys';

import { secureStorageService } from './secure-storage.service';

let inMemoryToken: string | null | undefined;

/**
 * Centralized JWT storage service backed by Expo SecureStore.
 *
 * Authentication model:
 * - Single JWT (no refresh token).
 * - No logout API endpoint; logout means removing the locally stored token.
 */
export const authTokenService = {
  async getToken(): Promise<string | null> {
    if (inMemoryToken !== undefined) {
      return inMemoryToken;
    }

    const stored = await secureStorageService.getItem(SECURE_STORAGE_KEYS.AUTH_TOKEN);
    inMemoryToken = stored;
    return stored;
  },

  async setToken(token: string): Promise<void> {
    inMemoryToken = token;
    await secureStorageService.setItem(SECURE_STORAGE_KEYS.AUTH_TOKEN, token);
  },

  async clearToken(): Promise<void> {
    inMemoryToken = null;
    await secureStorageService.deleteItem(SECURE_STORAGE_KEYS.AUTH_TOKEN);
  },

  resetMemoryCache(): void {
    inMemoryToken = undefined;
  },
};
