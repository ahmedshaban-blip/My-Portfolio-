import { createContext } from "react";
import type { MotionMode } from "@/lib/motion-tokens";

export interface AnimationContextValue {
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  /** calm | medium | bold — the one place the page's motion pace is set. */
  motionMode: MotionMode;
  setMotionMode: (mode: MotionMode) => void;
}

export const AnimationContext = createContext<AnimationContextValue | null>(null);
