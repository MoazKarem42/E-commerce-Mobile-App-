import type { Middleware } from '@reduxjs/toolkit';

/**
 * Register cross-cutting Redux middleware here (e.g., analytics or crash breadcrumbs)
 * only when there is a concrete application need.
 */
export const customMiddleware: Middleware[] = [];
