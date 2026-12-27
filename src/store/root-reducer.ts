import { combineReducers } from '@reduxjs/toolkit';

import { appPreferencesReducer } from './slices/app-preferences.slice';
import { authSessionReducer } from './slices/auth-session.slice';
import { uiFeedbackReducer } from './slices/ui-feedback.slice';

export const rootReducer = combineReducers({
  authSession: authSessionReducer,
  appPreferences: appPreferencesReducer,
  uiFeedback: uiFeedbackReducer,
});
