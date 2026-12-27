/**
 * Configurable brand accent palette.
 * Change these values in ONE place to rebrand the entire application.
 */
export const ACCENT_PALETTE = {
  primary: '#D4AF37', // Warm luxury gold for premium dark e-commerce
  pressed: '#B89328',
  soft: 'rgba(212, 175, 55, 0.14)',
  border: 'rgba(212, 175, 55, 0.35)',
  foreground: '#0B0B0D',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHigher: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderSubtle: string;
  accent: string;
  accentPressed: string;
  accentSoft: string;
  accentBorder: string;
  accentForeground: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  info: string;
  infoSoft: string;
  overlay: string;
  transparent: string;
}

export const darkColors: ThemeColors = {
  background: '#0B0B0D',
  surface: '#121216',
  surfaceElevated: '#19191F',
  surfaceHigher: '#222229',
  textPrimary: '#F5F5F7',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  border: '#292930',
  borderSubtle: '#1E1E24',
  accent: ACCENT_PALETTE.primary,
  accentPressed: ACCENT_PALETTE.pressed,
  accentSoft: ACCENT_PALETTE.soft,
  accentBorder: ACCENT_PALETTE.border,
  accentForeground: ACCENT_PALETTE.foreground,
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.14)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.14)',
  error: '#EF4444',
  errorSoft: 'rgba(239, 68, 68, 0.14)',
  info: '#38BDF8',
  infoSoft: 'rgba(56, 189, 248, 0.14)',
  overlay: 'rgba(0, 0, 0, 0.65)',
  transparent: 'transparent',
};

/**
 * Light theme token parity for future multi-theme support.
 */
export const lightColors: ThemeColors = {
  background: '#FAFAFB',
  surface: '#FFFFFF',
  surfaceElevated: '#F4F4F6',
  surfaceHigher: '#EAEAEF',
  textPrimary: '#111114',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  border: '#E4E4E7',
  borderSubtle: '#F0F0F3',
  accent: '#A8841F',
  accentPressed: '#8C6D17',
  accentSoft: 'rgba(168, 132, 31, 0.12)',
  accentBorder: 'rgba(168, 132, 31, 0.32)',
  accentForeground: '#FFFFFF',
  success: '#16A34A',
  successSoft: 'rgba(22, 163, 74, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  error: '#DC2626',
  errorSoft: 'rgba(220, 38, 38, 0.12)',
  info: '#0284C7',
  infoSoft: 'rgba(2, 132, 199, 0.12)',
  overlay: 'rgba(11, 11, 13, 0.45)',
  transparent: 'transparent',
};
