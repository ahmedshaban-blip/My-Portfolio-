import type { Variants, Transition } from "framer-motion";
import type { MotionTokens } from "@/lib/motion-tokens";

/**
 * Every variant on the site, built from the motion tokens.
 *
 * Nothing here carries a duration, a distance or a stagger of its own: the
 * numbers come from `--motion-*` in index.css, so switching mode changes the
 * page without editing a component. Transform and opacity only, tween-based
 * (predictable frame cost, no spring to re-tune per component).
 */
export const easeProfessional = [0.22, 1, 0.36, 1] as const;

/** The skill's ease-out-cubic: entrances that arrive rather than creep. */
export const easeArrival = [0.33, 1, 0.68, 1] as const;

export const sectionViewport = {
  once: true,
  amount: 0.01,
  margin: "0px 0px -12% 0px",
} as const;

export type RevealDirection = "up" | "down" | "left" | "right";

/** Extra list items joining a visible list — capped so the tail never waits. */
export function listEntryDelay(index: number, step = 0.02, cap = 0.12): number {
  return Math.min(index * step, cap);
}

export function motionVariants(t: MotionTokens) {
  const rise = (axis: "x" | "y", distance: number, duration: number): Variants =>
    axis === "x"
      ? {
          hidden: { opacity: 0, x: distance },
          visible: { opacity: 1, x: 0, transition: { duration, ease: easeArrival } },
        }
      : {
          hidden: { opacity: 0, y: distance },
          visible: { opacity: 1, y: 0, transition: { duration, ease: easeArrival } },
        };

  const fade = (duration: number): Variants => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration, ease: easeArrival } },
  });

  const sectionCard = rise("y", t.revealDistance, t.reveal);

  /** A section arrives as one event; the cards land on it in reading order. */
  const sectionStagger: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: t.stagger,
        delayChildren: t.stagger,
      },
    },
  };

  const directional: Record<RevealDirection, Variants> = {
    up: sectionCard,
    down: rise("y", -t.revealDistance, t.reveal),
    left: rise("x", t.revealDistance, t.reveal),
    right: rise("x", -t.revealDistance, t.reveal),
  };

  /** Mobile halves the horizontal throw: a 16px slide on a 360px viewport
   *  re-rasterises a wider band than the vertical equivalent. */
  const mobileDirectional: Record<RevealDirection, Variants> = {
    up: rise("y", t.revealDistance / 2, t.reveal),
    down: rise("y", -t.revealDistance / 2, t.reveal),
    left: rise("x", t.revealDistance / 2, t.reveal),
    right: rise("x", -t.revealDistance / 2, t.reveal),
  };

  const tween = (duration: number): Transition => ({ type: "tween", duration, ease: easeProfessional });

  return {
    fadeUp: rise("y", t.distance, t.enter),
    fadeIn: fade(t.enter),
    scaleIn: {
      hidden: { opacity: 0, scale: t.scaleFrom },
      visible: { opacity: 1, scale: 1, transition: { duration: t.enter, ease: easeArrival } },
    } as Variants,
    staggerContainer: {
      hidden: {},
      visible: { transition: { staggerChildren: t.stagger, delayChildren: t.stagger } },
    } as Variants,
    staggerItem: rise("y", t.revealDistance, t.reveal),
    sectionStagger,
    sectionCard,
    heroStaggerContainer: {
      hidden: {},
      visible: { transition: { staggerChildren: t.stagger, delayChildren: t.stagger } },
    } as Variants,
    heroWordReveal: rise("y", t.distance, t.enter),
    revealOnScroll: sectionCard,
    revealFromRight: directional.right,
    revealFromLeft: directional.left,
    revealFromTop: directional.down,
    revealFromDown: directional.up,
    directionVariant: (direction: RevealDirection = "up") => directional[direction],
    directionVariantMobile: (direction: RevealDirection = "up") => mobileDirectional[direction],
    /** Shared-element travel: long enough to follow, short enough to stay snappy. */
    plateTransition: tween(t.move),
    indexRuleTransition: tween(t.move),
    /** Sheets and overlays: opacity only, so nothing fights the travelling plate. */
    sheetTransition: tween(t.sheetOut),
    stepTransition: tween(t.move),
    /** The active indicator gliding between two links. */
    springTransition: tween(t.move),
  };
}

export type MotionVariants = ReturnType<typeof motionVariants>;
