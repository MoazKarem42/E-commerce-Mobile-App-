import { useCallback, useEffect, useRef, useState } from 'react';

import { useAppDispatch } from '@/store/hooks';
import { setHasCompletedOnboarding } from '@/store/slices/app-preferences.slice';

import { ONBOARDING_ANIMATION } from '../constants';

export function useOnboardingScreen() {
  const dispatch = useAppDispatch();
  const [isExiting, setIsExiting] = useState(false);

  const hasCompletedRef = useRef(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
  }, []);

  const handleComplete = useCallback(() => {
    if (hasCompletedRef.current) {
      return;
    }
    hasCompletedRef.current = true;
    clearTimers();
    dispatch(setHasCompletedOnboarding(true));
  }, [clearTimers, dispatch]);

  useEffect(() => {
    const startExitDelay = Math.max(
      ONBOARDING_ANIMATION.HOLD_DURATION_MS - ONBOARDING_ANIMATION.EXIT_DURATION_MS,
      0,
    );

    exitTimerRef.current = setTimeout(() => {
      exitTimerRef.current = null;
      setIsExiting(true);
      completeTimerRef.current = setTimeout(() => {
        completeTimerRef.current = null;
        handleComplete();
      }, ONBOARDING_ANIMATION.EXIT_DURATION_MS);
    }, startExitDelay);

    return clearTimers;
  }, [clearTimers, handleComplete]);

  return {
    isExiting,
    handleComplete,
  };
}
