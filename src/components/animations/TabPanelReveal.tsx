import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { motion, type MotionProps } from "framer-motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";

interface TabPanelRevealProps
  extends Omit<HTMLAttributes<HTMLDivElement>, keyof MotionProps> {
  /** The section's single, one-shot scroll trigger has fired. */
  arrived: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}

/**
 * One tab's cards.
 *
 * A panel is mounted by a tab switch, not by the page, so it cannot hang its
 * own arrival on its own intersection. Radix unmounts the inactive panel, and
 * the grid that comes back can sit only a sliver inside the viewport — under
 * any area threshold — so its cards would wait at opacity 0 for a scroll that
 * may never come.
 *
 * The scroll trigger therefore lives on the section and fires once (`arrived`).
 * This panel animates from its own mount as soon as the section has arrived:
 * a switch lands the new cards immediately, while the first arrival is still
 * staged by that one trigger instead of by twelve independent observers.
 *
 * Props are spread onto the element because Radix mounts the panel through
 * `asChild`: its `role`, `id` and `aria-*` have to survive the slot.
 */
export const TabPanelReveal = forwardRef<HTMLDivElement, TabPanelRevealProps>(
  function TabPanelReveal({ arrived, reducedMotion, className, children, ...rest }, ref) {
    const { staggerContainer } = useMotionVariants();

    if (reducedMotion) {
      return (
        <div ref={ref} className={className} {...rest}>
          {children}
        </div>
      );
    }

    return (
      <motion.div
        ref={ref}
        variants={staggerContainer}
        initial="hidden"
        animate={arrived ? "visible" : "hidden"}
        className={className}
        {...rest}
      >
        {children}
      </motion.div>
    );
  },
);
