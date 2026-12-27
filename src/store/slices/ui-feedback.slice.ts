import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title?: string;
  message: string;
  tone: ToastTone;
  durationMs?: number;
}

export interface UiFeedbackState {
  activeToast: ToastMessage | null;
}

const initialState: UiFeedbackState = {
  activeToast: null,
};

const uiFeedbackSlice = createSlice({
  name: 'uiFeedback',
  initialState,
  reducers: {
    showToast(state, action: PayloadAction<Omit<ToastMessage, 'id'> & { id?: string }>) {
      state.activeToast = {
        id: action.payload.id ?? `${Date.now()}`,
        title: action.payload.title,
        message: action.payload.message,
        tone: action.payload.tone,
        durationMs: action.payload.durationMs ?? 3500,
      };
    },
    dismissToast(state, action: PayloadAction<string | undefined>) {
      if (!action.payload || state.activeToast?.id === action.payload) {
        state.activeToast = null;
      }
    },
  },
});

export const { showToast, dismissToast } = uiFeedbackSlice.actions;
export const uiFeedbackReducer = uiFeedbackSlice.reducer;
