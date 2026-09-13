/**
 * Unified Landing Page Entrance Animations
 * Consistent curve, duration, and scroll-trigger behavior for all components, cards, and images.
 */

export const LANDING_ANIMATION = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' as const },
  transition: {
    duration: 0.6,
    ease: [0.16, 1, 0.3, 1] as const,
  },
};

export const getLandingTransition = (delay = 0) => ({
  duration: 0.6,
  delay,
  ease: [0.16, 1, 0.3, 1] as const,
});
