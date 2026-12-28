export const ACCENT_PALETTE = {
  primary: '#C00014',
  pressed: '#9E0011',
  brand: '#ED1D24',
  text: '#F24449',
  soft: 'rgba(192, 0, 20, 0.15)',
  border: '#ED1D24',
  foreground: '#FFFFFF',
  secondary: '#F59E0B',
} as const;

export interface ThemeColors {
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceCard: string;
  surfaceElevated: string;
  surfaceControl: string;
  surfaceHigher: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textDisabled: string;
  accent: string;
  accentPressed: string;
  accentBrand: string;
  accentText: string;
  accentSoft: string;
  accentBorder: string;
  accentForeground: string;
  secondaryAccent: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  borderFocus: string;
  borderSelected: string;
  borderError: string;
  divider: string;
  success: string;
  successSoft: string;
  successBorder: string;
  successForeground: string;
  warning: string;
  warningSoft: string;
  warningBorder: string;
  warningForeground: string;
  error: string;
  errorSoft: string;
  errorBorder: string;
  errorForeground: string;
  info: string;
  infoSoft: string;
  infoBorder: string;
  infoForeground: string;
  rating: string;
  disabled: string;
  disabledForeground: string;
  focus: string;
  selected: string;
  selectedSoft: string;
  skeletonBase: string;
  skeletonHighlight: string;
  overlay: string;
  transparent: string;
}

export const darkColors: ThemeColors = {
  background: '#0B0B0D',
  backgroundSecondary: '#121216',
  surface: '#121216',
  surfaceCard: '#19191F',
  surfaceElevated: '#19191F',
  surfaceControl: '#222229',
  surfaceHigher: '#222229',
  textPrimary: '#F5F5F7',
  textSecondary: '#A1A1AA',
  textMuted: '#8E8E98',
  textInverse: '#FFFFFF',
  textDisabled: '#63636B',
  accent: ACCENT_PALETTE.primary,
  accentPressed: ACCENT_PALETTE.pressed,
  accentBrand: ACCENT_PALETTE.brand,
  accentText: ACCENT_PALETTE.text,
  accentSoft: ACCENT_PALETTE.soft,
  accentBorder: ACCENT_PALETTE.border,
  accentForeground: ACCENT_PALETTE.foreground,
  secondaryAccent: ACCENT_PALETTE.secondary,
  border: '#292930',
  borderSubtle: '#1E1E24',
  borderStrong: '#3F3F46',
  borderFocus: '#F24449',
  borderSelected: '#ED1D24',
  borderError: '#EF4444',
  divider: '#292930',
  success: '#A7F3D0',
  successSoft: '#064E3B',
  successBorder: '#065F46',
  successForeground: '#A7F3D0',
  warning: '#FDE68A',
  warningSoft: '#451A03',
  warningBorder: '#78350F',
  warningForeground: '#FDE68A',
  error: '#EF4444',
  errorSoft: '#450A0A',
  errorBorder: '#EF4444',
  errorForeground: '#FECACA',
  info: '#93C5FD',
  infoSoft: '#172554',
  infoBorder: '#1E3A8A',
  infoForeground: '#BFDBFE',
  rating: '#F59E0B',
  disabled: '#19191F',
  disabledForeground: '#63636B',
  focus: 'rgba(242, 68, 73, 0.28)',
  selected: '#222229',
  selectedSoft: 'rgba(237, 29, 36, 0.12)',
  skeletonBase: '#19191F',
  skeletonHighlight: '#25252E',
  overlay: 'rgba(0, 0, 0, 0.68)',
  transparent: 'transparent',
};

export const lightColors: ThemeColors = {
  background: '#F6F6F8',
  backgroundSecondary: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceCard: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceControl: '#F0F0F4',
  surfaceHigher: '#F0F0F4',
  textPrimary: '#111114',
  textSecondary: '#52525B',
  textMuted: '#666670',
  textInverse: '#FFFFFF',
  textDisabled: '#9CA3AF',
  accent: '#C00014',
  accentPressed: '#9E0011',
  accentBrand: '#DC141B',
  accentText: '#B80014',
  accentSoft: 'rgba(192, 0, 20, 0.10)',
  accentBorder: '#C00014',
  accentForeground: '#FFFFFF',
  secondaryAccent: '#D97706',
  border: '#E4E4E8',
  borderSubtle: '#EFEFF3',
  borderStrong: '#D4D4DC',
  borderFocus: '#C00014',
  borderSelected: '#C00014',
  borderError: '#DC2626',
  divider: '#E4E4E8',
  success: '#065F46',
  successSoft: '#D1FAE5',
  successBorder: '#6EE7B7',
  successForeground: '#065F46',
  warning: '#92400E',
  warningSoft: '#FEF3C7',
  warningBorder: '#FCD34D',
  warningForeground: '#92400E',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  errorBorder: '#DC2626',
  errorForeground: '#991B1B',
  info: '#1D4ED8',
  infoSoft: '#DBEAFE',
  infoBorder: '#93C5FD',
  infoForeground: '#1E40AF',
  rating: '#D97706',
  disabled: '#F0F0F4',
  disabledForeground: '#9CA3AF',
  focus: 'rgba(192, 0, 20, 0.20)',
  selected: '#FEF2F2',
  selectedSoft: 'rgba(192, 0, 20, 0.08)',
  skeletonBase: '#EAEAEF',
  skeletonHighlight: '#F4F4F7',
  overlay: 'rgba(11, 11, 13, 0.45)',
  transparent: 'transparent',
};
