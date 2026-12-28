import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { easeArrival } from "@/lib/animation-variants";
import { useMotionTokens } from "@/hooks/useMotionTokens";

/**
 * 10 — the four actions land in order.
 * 11 — a row answers the pointer.
 *
 * Four rows arriving as one block gives every action the same weight. A short
 * stagger says "start here", then the rest. The pointer feedback (fill, 2px
 * icon nudge, 2px accent rail) is CSS on `.uv-menu-item` so it stays on the
 * compositor and mirrors in RTL; the arrival is a variant so it can follow the
 * mode's stagger.
 */
export function CVMenuItem({
  icon: Icon,
  label,
  index,
  onSelect,
  buttonRef,
}: {
  icon: LucideIcon;
  label: string;
  index: number;
  onSelect: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  const t = useMotionTokens();

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onSelect}
      initial={{ opacity: 0, y: t.nudge * 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: t.move,
        ease: easeArrival,
        delay: Math.min(index, t.maxStaggered) * t.stagger,
      }}
      className="uv-menu-item flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left focus-visible:outline-none"
    >
      <Icon className="uv-menu-icon h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="text-sm text-foreground">{label}</span>
    </motion.button>
  );
}
