import type { Transition, Variants } from "framer-motion";

/**
 * Refined editorial cubic-bezier easing used across FitWear motion.
 */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  fast: 0.2,
  base: 0.35,
  slow: 0.55,
  image: 0.65,
} as const;

export const editorialTransition: Transition = {
  duration: MOTION_DURATION.base,
  ease: EDITORIAL_EASE,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
} as const;

/**
 * Subtle fade-in animation.
 */
export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: MOTION_DURATION.base,
      ease: EDITORIAL_EASE,
    },
  },
};

/**
 * Editorial slide-up + fade entrance.
 */
export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.slow,
      ease: EDITORIAL_EASE,
    },
  },
};

/**
 * Container variants for staggered children reveals.
 */
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

/**
 * Child item variants paired with `staggerContainerVariants`.
 */
export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.base,
      ease: EDITORIAL_EASE,
    },
  },
};

/**
 * Subtle hover lift for interactive cards & editorial tiles.
 */
export const hoverLiftTransition: Transition = {
  duration: MOTION_DURATION.fast,
  ease: EDITORIAL_EASE,
};

/**
 * Smooth image scale/opacity reveal.
 */
export const imageRevealVariants: Variants = {
  hidden: { opacity: 0, scale: 1.04 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.image,
      ease: EDITORIAL_EASE,
    },
  },
};

/**
 * Accessible modal backdrop & panel transitions.
 */
export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.16, ease: EDITORIAL_EASE },
  },
};

export const modalPanelVariants: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.98,
    transition: { duration: 0.18, ease: EDITORIAL_EASE },
  },
};

/**
 * Subtle page/view entrance transition for Storefront and Admin routes.
 */
export const pageTransitionVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: EDITORIAL_EASE },
  },
};

/**
 * Crisp dropdown & popover entrance/exit transitions.
 */
export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.98,
    transition: { duration: 0.14, ease: EDITORIAL_EASE },
  },
};

/**
 * Right-side slide-in drawer transition (Cart Drawer, Filter Drawer).
 */
export const drawerRightVariants: Variants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: { duration: 0.3, ease: EDITORIAL_EASE },
  },
  exit: {
    x: "100%",
    transition: { duration: 0.22, ease: EDITORIAL_EASE },
  },
};

/**
 * Left-side slide-in drawer transition (Mobile Navigation, Admin Sidebar).
 */
export const drawerLeftVariants: Variants = {
  hidden: { x: "-100%" },
  visible: {
    x: 0,
    transition: { duration: 0.3, ease: EDITORIAL_EASE },
  },
  exit: {
    x: "-100%",
    transition: { duration: 0.22, ease: EDITORIAL_EASE },
  },
};

/**
 * Subtle form feedback / inline alert reveal.
 */
export const feedbackVariants: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: EDITORIAL_EASE },
  },
};

/**
 * KPI / Admin card entrance preset.
 */
export const cardEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EDITORIAL_EASE },
  },
};

/**
 * Returns an instant transition when the user prefers reduced motion,
 * otherwise returns the requested FitWear editorial transition.
 */
export function getMotionTransition(
  prefersReducedMotion: boolean | null,
  duration: number = MOTION_DURATION.base,
): Transition {
  if (prefersReducedMotion) {
    return { duration: 0.01 };
  }
  return { duration, ease: EDITORIAL_EASE };
}
