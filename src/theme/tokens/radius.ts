export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  control: 8,
  input: 8,
  button: 8,
  card: 12,
  sheet: 16,
  dialog: 12,
  surfaceLarge: 16,
  pill: 9999,
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
