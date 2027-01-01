export const ACCENT_PALETTE = {
  primary: '#C40014',
  pressed: '#9E0010',
  brand: '#D9141E',
  text: '#FF5C62',
  soft: 'rgba(196, 0, 20, 0.14)',
  border: '#6E1D24',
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
  surfaceMedia: string;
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
  errorSolid: string;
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
  background: '#09090B',
  backgroundSecondary: '#0F0F13',
  surface: '#111116',
  surfaceCard: '#16161C',
  surfaceElevated: '#1D1D25',
  surfaceControl: '#23232D',
  surfaceHigher: '#2B2B37',
  surfaceMedia: '#1B1B22',
  textPrimary: '#F4F4F6',
  textSecondary: '#A8A8B3',
  textMuted: '#8A8A96',
  textInverse: '#FFFFFF',
  textDisabled: '#63636F',
  accent: ACCENT_PALETTE.primary,
  accentPressed: ACCENT_PALETTE.pressed,
  accentBrand: ACCENT_PALETTE.brand,
  accentText: ACCENT_PALETTE.text,
  accentSoft: ACCENT_PALETTE.soft,
  accentBorder: ACCENT_PALETTE.border,
  accentForeground: ACCENT_PALETTE.foreground,
  secondaryAccent: ACCENT_PALETTE.secondary,
  border: '#272731',
  borderSubtle: '#1E1E26',
  borderStrong: '#686878',
  borderFocus: '#FF5C62',
  borderSelected: '#D9141E',
  borderError: '#F97066',
  divider: '#272731',
  success: '#34D399',
  successSoft: '#0D261F',
  successBorder: '#1B5E48',
  successForeground: '#A7F3D0',
  warning: '#FBBF24',
  warningSoft: '#291D0A',
  warningBorder: '#6B4712',
  warningForeground: '#FDE68A',
  error: '#F97066',
  errorSolid: '#D92D20',
  errorSoft: '#2A1215',
  errorBorder: '#6E2228',
  errorForeground: '#FCA5A5',
  info: '#60A5FA',
  infoSoft: '#101D36',
  infoBorder: '#23447A',
  infoForeground: '#BFDBFE',
  rating: '#F59E0B',
  disabled: '#16161C',
  disabledForeground: '#63636F',
  focus: 'rgba(255, 92, 98, 0.28)',
  selected: '#23232D',
  selectedSoft: 'rgba(217, 20, 30, 0.14)',
  skeletonBase: '#16161C',
  skeletonHighlight: '#23232D',
  overlay: 'rgba(0, 0, 0, 0.68)',
  transparent: 'transparent',
};

export const lightColors: ThemeColors = {
  background: '#F4F4F6',
  backgroundSecondary: '#F4F4F6',
  surface: '#FFFFFF',
  surfaceCard: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceControl: '#EBEBF0',
  surfaceHigher: '#E2E2E9',
  surfaceMedia: '#F0F0F4',
  textPrimary: '#111115',
  textSecondary: '#4E4E58',
  textMuted: '#646470',
  textInverse: '#FFFFFF',
  textDisabled: '#9898A3',
  accent: '#C40014',
  accentPressed: '#9E0010',
  accentBrand: '#C8101A',
  accentText: '#B50012',
  accentSoft: 'rgba(196, 0, 20, 0.09)',
  accentBorder: '#E8A0A6',
  accentForeground: '#FFFFFF',
  secondaryAccent: '#D97706',
  border: '#E2E2E8',
  borderSubtle: '#ECECF1',
  borderStrong: '#8B8B98',
  borderFocus: '#C40014',
  borderSelected: '#C40014',
  borderError: '#C81E1E',
  divider: '#E2E2E8',
  success: '#047857',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  successForeground: '#065F46',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  warningForeground: '#92400E',
  error: '#C81E1E',
  errorSolid: '#C81E1E',
  errorSoft: '#FEF2F2',
  errorBorder: '#F3B4B4',
  errorForeground: '#991B1B',
  info: '#1D4ED8',
  infoSoft: '#EFF6FF',
  infoBorder: '#BFDBFE',
  infoForeground: '#1E40AF',
  rating: '#D97706',
  disabled: '#EBEBF0',
  disabledForeground: '#9898A3',
  focus: 'rgba(196, 0, 20, 0.20)',
  selected: '#FEF2F2',
  selectedSoft: 'rgba(196, 0, 20, 0.08)',
  skeletonBase: '#EAEAEF',
  skeletonHighlight: '#F4F4F7',
  overlay: 'rgba(11, 11, 13, 0.45)',
  transparent: 'transparent',
};
