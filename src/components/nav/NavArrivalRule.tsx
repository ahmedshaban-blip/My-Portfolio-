import { useEffect, useState } from "react";
import { useAnimationContext } from "@/hooks/useAnimationContext";

/**
 * 02 — an arrival rule when you land.
 *
 * A section you scrolled to announces itself; a section you clicked to does
 * not. This is one 1px accent line that runs across the bar once when a nav
 * link (or a deep link) takes you somewhere, then removes itself. It is a
 * keyframe, not a transition, because it has to play and be gone.
 *
 * Reduced motion and Calm drop the token duration to 1ms, so the line never
 * appears to move; nothing else changes.
 */
export function NavArrivalRule({ trigger }: { trigger: number }) {
  const { reducedMotion } = useAnimationContext();
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    setRunId(trigger);
  }, [trigger]);

  if (!runId || reducedMotion) return null;

  return <span key={runId} aria-hidden="true" className="uv-arrival-rule" />;
}
