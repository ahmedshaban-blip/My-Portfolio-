import { useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { AnimationContext } from "@/context/animation-context-store";
import { MOTION_MODES, type MotionMode } from "@/lib/motion-tokens";

const STORAGE_KEY = "prefers-reduced-motion";
const MODE_KEY = "motion-mode";
const DEFAULT_MODE: MotionMode = "medium";

function readStoredMode(): MotionMode {
  if (typeof window === "undefined") return DEFAULT_MODE;
  const stored = localStorage.getItem(MODE_KEY);
  return stored && (MOTION_MODES as readonly string[]).includes(stored)
    ? (stored as MotionMode)
    : DEFAULT_MODE;
}

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) return stored === "true";
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [motionMode, setMode] = useState<MotionMode>(readStoredMode);

  /** The mode is the one switch every CSS token and every variant reads. */
  const setMotionMode = useCallback((mode: MotionMode) => {
    document.documentElement.dataset.motion = mode;
    localStorage.setItem(MODE_KEY, mode);
    setMode(mode);
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = motionMode;
  }, [motionMode]);

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", reducedMotion);
    document.documentElement.style.scrollBehavior = reducedMotion ? "auto" : "";
  }, [reducedMotion]);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => {
      if (localStorage.getItem(STORAGE_KEY) === null) {
        setReducedMotion(e.matches);
      }
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  const value = useMemo(
    () => ({ reducedMotion, toggleReducedMotion, motionMode, setMotionMode }),
    [reducedMotion, toggleReducedMotion, motionMode, setMotionMode]
  );

  return (
    <AnimationContext.Provider value={value}>
      {children}
    </AnimationContext.Provider>
  );
}

