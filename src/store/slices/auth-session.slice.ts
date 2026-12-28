import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AuthSessionStatus = 'hydrating' | 'guest' | 'authenticated' | 'deactivated';

export interface AuthSessionState {
  status: AuthSessionStatus;
  hasToken: boolean;
  deactivationMessage: string | null;
  pendingRedirect: string | null;
}

const initialState: AuthSessionState = {
  status: 'hydrating',
  hasToken: false,
  deactivationMessage: null,
  pendingRedirect: null,
};

// Raw JWT lives exclusively in Expo SecureStore and is never stored in Redux state.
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
    clearDeactivationMessage(state) {
      state.deactivationMessage = null;
      if (state.status === 'deactivated') {
        state.status = 'guest';
      }
    },
    setPendingRedirect(state, action: PayloadAction<string | null>) {
      state.pendingRedirect = action.payload;
    },
    clearPendingRedirect(state) {
      state.pendingRedirect = null;
    },
  },
});

export const {
  setSessionHydrated,
  setAuthenticatedSession,
  clearSession,
  setAccountDeactivated,
  clearDeactivationMessage,
  setPendingRedirect,
  clearPendingRedirect,
} = authSessionSlice.actions;

export const authSessionReducer = authSessionSlice.reducer;
