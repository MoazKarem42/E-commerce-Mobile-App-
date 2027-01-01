import { Stack } from 'expo-router';
import React from 'react';

import { AdminRoleGuard } from '@/features/admin/shared';

export default function AdminLayout() {
  return (
    <AdminRoleGuard>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminRoleGuard>
  );
}
