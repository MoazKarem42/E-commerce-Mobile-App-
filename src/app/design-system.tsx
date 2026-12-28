import { Redirect } from 'expo-router';
import React from 'react';

import { DesignSystemPlaygroundScreen } from '@/features/design-system-playground';

export default function DesignSystemRoute() {
  if (!__DEV__) {
    return <Redirect href="/(tabs)" />;
  }

  return <DesignSystemPlaygroundScreen />;
}
