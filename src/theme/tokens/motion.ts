export const motion = {
  durations: {
    fast: 120,
    standard: 220,
    emphasized: 320,
    sheet: 300,
    feedback: 180,
  },
  springs: {
    snappy: {
      damping: 20,
      stiffness: 340,
      mass: 0.8,
    },
    gentle: {
      damping: 24,
      stiffness: 220,
      mass: 1,
    },
    sheet: {
      damping: 28,
      stiffness: 260,
      mass: 0.9,
    },
  },
  scales: {
    press: 0.98,
    pressSubtle: 0.99,
  },
} as const;

export type MotionTokens = typeof motion;
