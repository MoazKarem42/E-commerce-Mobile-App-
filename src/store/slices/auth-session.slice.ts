import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AuthSessionStatus = 'hydrating' | 'guest' | 'authenticated' | 'deactivated';

export interface AuthSessionState {
  status: AuthSessionStatus;
  hasToken: boolean;
  deactivationMessage: string | null;
}

const initialState: AuthSessionState = {
  status: 'hydrating',
  hasToken: false,
  deactivationMessage: null,
};

/**
 * Tracks client-side session status only.
 * The raw JWT is NEVER stored in Redux state — it lives exclusively in Expo SecureStore.
 */
const authSessionSlice = createSlice({
  name: 'authSession',
  initialState,
  reducers: {
    setSessionHydrated(state, action: PayloadAction<{ hasToken: boolean }>) {
      state.hasToken = action.payload.hasToken;
      state.status = action.payload.hasToken ? 'authenticated' : 'guest';
      state.deactivationMessage = null;
    },
    setAuthenticatedSession(state) {
      state.hasToken = true;
      state.status = 'authenticated';
      state.deactivationMessage = null;
    },
    clearSession(state) {
      state.hasToken = false;
      state.status = 'guest';
      state.deactivationMessage = null;
    },
    setAccountDeactivated(state, action: PayloadAction<string | null | undefined>) {
      state.hasToken = false;
      state.status = 'deactivated';
      state.deactivationMessage = action.payload ?? null;
    },
  },
});

export const { setSessionHydrated, setAuthenticatedSession, clearSession, setAccountDeactivated } =
  authSessionSlice.actions;

export const authSessionReducer = authSessionSlice.reducer;
