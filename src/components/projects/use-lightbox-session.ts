import { useEffect } from "react";

/**
 * The fullscreen stage's side effects: the page behind it stops scrolling,
 * the keyboard drives it, and a new image starts at fit size.
 */
export function useLightboxSession({
  onClose,
  step,
  resetView,
  safeIndex,
}: {
  onClose: () => void;
  step: (dir: 1 | -1) => void;
  resetView: () => void;
  safeIndex: number;
}) {
  // Lock background scroll + keyboard controls.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, step]);

  // Reset zoom when switching images (the browser hook preloads neighbours).
  useEffect(() => {
    resetView();
  }, [safeIndex, resetView]);

}
