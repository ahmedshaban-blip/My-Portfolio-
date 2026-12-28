import { createContext } from "react";
import type { MotionMode } from "@/lib/motion-tokens";

export interface AnimationContextValue {
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  /** The pace the site ships on. Read-only on purpose: there is no control. */
  motionMode: MotionMode;
}

export const AnimationContext = createContext<AnimationContextValue | null>(null);
