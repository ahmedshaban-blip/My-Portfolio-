import { useEffect } from "react";
import type { MotionValue } from "framer-motion";

/**
 * Wheel zoom, a first measurement once the stage is on screen, and a re-clamp
 * on resize. Kept apart from the zoom maths so each file stays one idea.
 */
export function useLightboxStageEffects({
  stageRef,
  sc,
  tx,
  ty,
  zoomAt,
  measure,
  clampPan,
}: {
  stageRef: React.RefObject<HTMLDivElement>;
  sc: MotionValue<number>;
  tx: MotionValue<number>;
  ty: MotionValue<number>;
  zoomAt: (clientX: number, clientY: number, next: number) => void;
  measure: () => void;
  clampPan: (x: number, y: number, scale: number) => { x: number; y: number };
}) {
  // Mouse-wheel zoom (desktop). Native non-passive listener — React's onWheel
  // is passive at the root and can't preventDefault the page zoom/scroll.
  // Exponential factor feels right for both wheel mice and trackpads.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      zoomAt(e.clientX, e.clientY, sc.get() * Math.exp(-e.deltaY * unit * 0.0018));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [sc, zoomAt]);

  // Warm the geometry cache once the lightbox is on screen, so a wheel or
  // pinch that arrives before `onLoad` anchors around the real stage centre.
  useEffect(() => {
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [measure]);

  // Keep pan clamped across viewport resizes while zoomed.
  useEffect(() => {
    const onResize = () => {
      measure();
      if (sc.get() > 1.01) {
        const { x, y } = clampPan(tx.get(), ty.get(), sc.get());
        tx.set(x);
        ty.set(y);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampPan, measure, sc, tx, ty]);

}
