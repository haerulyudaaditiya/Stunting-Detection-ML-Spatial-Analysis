export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 36,
  mass: 0.7,
};

export const TWEEN_FAST = {
  duration: 0.18,
  ease: EASE_OUT,
};

export const TWEEN_SMOOTH = {
  duration: 0.24,
  ease: EASE_OUT,
};
