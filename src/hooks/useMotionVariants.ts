import { useMemo } from "react";
import { motionVariants, type MotionVariants } from "@/lib/animation-variants";
import { useMotionTokens } from "@/hooks/useMotionTokens";

/** Every variant the site uses, rebuilt when the mode or reduced motion changes. */
export function useMotionVariants(): MotionVariants {
  const tokens = useMotionTokens();
  return useMemo(() => motionVariants(tokens), [tokens]);
}
