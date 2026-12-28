import { useMemo } from "react";
import { useAnimationContext } from "@/hooks/useAnimationContext";
import { readMotionTokens, reducedTokens, type MotionTokens } from "@/lib/motion-tokens";

/**
 * The resolved motion tokens for the current mode and reduced-motion setting.
 *
 * Read from CSS, not duplicated in JS: one source, so the numbers on screen and
 * the numbers in the code cannot drift. Re-read only when the mode or the
 * reduced-motion switch changes.
 */
export function useMotionTokens(): MotionTokens {
  const { reducedMotion, motionMode } = useAnimationContext();
  return useMemo(() => {
    const tokens = readMotionTokens();
    return reducedMotion ? reducedTokens(tokens) : tokens;
  }, [reducedMotion, motionMode]);
}
