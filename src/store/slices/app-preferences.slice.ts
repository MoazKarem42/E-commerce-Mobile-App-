import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { APP_CONSTANTS } from '@/constants/app';
import type { AppLanguage, ThemeMode } from '@/types/common';

export interface AppPreferencesState {
  language: AppLanguage;
  themeMode: ThemeMode;
  hasCompletedOnboarding: boolean;
  isHydrated: boolean;
}

const initialState: AppPreferencesState = {
  language: APP_CONSTANTS.DEFAULT_LANGUAGE,
  themeMode: APP_CONSTANTS.DEFAULT_THEME_MODE,
  hasCompletedOnboarding: false,
  isHydrated: false,
};

const appPreferencesSlice = createSlice({
  name: 'appPreferences',
  initialState,
  reducers: {
    hydratePreferences(
      state,
      action: PayloadAction<{
        language: AppLanguage;
        themeMode: ThemeMode;
      }>,
    ) {
      state.language = action.payload.language;
      state.themeMode = action.payload.themeMode;
      state.isHydrated = true;
    },
    setLanguage(state, action: PayloadAction<AppLanguage>) {
      state.language = action.payload;
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    setHasCompletedOnboarding(state, action: PayloadAction<boolean>) {
      state.hasCompletedOnboarding = action.payload;
    },
  },
});

export const { hydratePreferences, setLanguage, setThemeMode, setHasCompletedOnboarding } =
  appPreferencesSlice.actions;
export const appPreferencesReducer = appPreferencesSlice.reducer;
