import { Button } from "@/components/ui/button";
import { MOTION_MODES, type MotionMode } from "@/lib/motion-tokens";
import { useAnimationContext } from "@/hooks/useAnimationContext";

const LABEL: Record<MotionMode, string> = { calm: "C", medium: "M", bold: "B" };
const NAME: Record<MotionMode, string> = { calm: "Calm", medium: "Medium", bold: "Bold" };

/**
 * The mode switch: one control, three paces. It only sets `data-motion` on the
 * document root, which is where every --motion-* token is resolved, so nothing
 * re-renders to change pace except the components that read the tokens.
 *
 * Cycles Calm -> Medium -> Bold. Reduced motion stays its own switch: it is the
 * accessibility gate, not a pace.
 */
export function MotionModeToggle() {
  const { motionMode, setMotionMode } = useAnimationContext();
  const next = MOTION_MODES[(MOTION_MODES.indexOf(motionMode) + 1) % MOTION_MODES.length];

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full text-[0.7rem] font-semibold uppercase tracking-wider hover:bg-primary/15 hover:text-accent-strong"
      onClick={() => setMotionMode(next)}
      title={`Motion pace: ${NAME[motionMode]}. Switch to ${NAME[next]}.`}
      aria-label={`Motion pace ${NAME[motionMode]}. Switch to ${NAME[next]}.`}
    >
      <span aria-hidden="true">{LABEL[motionMode]}</span>
    </Button>
  );
}
