import { darkColors, lightColors, type ThemeColors } from './colors';
import { componentDimensions, iconSizes } from './dimensions';
import { elevation } from './elevation';
import { radius } from './radius';
import { spacing } from './spacing';
import { fontFamilies, typography } from './typography';
import type { ThemeMode } from '@/types/common';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  typography: typeof typography;
  fontFamilies: typeof fontFamilies;
  spacing: typeof spacing;
  radius: typeof radius;
  elevation: typeof elevation;
  iconSizes: typeof iconSizes;
  dimensions: typeof componentDimensions;
}

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  colors: darkColors,
  typography,
  fontFamilies,
  spacing,
  radius,
  elevation,
  iconSizes,
  dimensions: componentDimensions,
};

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  colors: lightColors,
  typography,
  fontFamilies,
  spacing,
  radius,
  elevation,
  iconSizes,
  dimensions: componentDimensions,
};

export function getTheme(mode: ThemeMode): AppTheme {
  return mode === 'light' ? lightTheme : darkTheme;
}

export { ACCENT_PALETTE, darkColors, lightColors, type ThemeColors } from './colors';
export { componentDimensions, iconSizes } from './dimensions';
export { elevation, type ElevationLevel } from './elevation';
export { radius, type RadiusToken } from './radius';
export { spacing, type SpacingToken } from './spacing';
export {
  fontFamilies,
  typography,
  type FontFamilySet,
  type TypographyScale,
  type TypographyVariant,
} from './typography';
