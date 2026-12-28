import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { MotionValue } from "framer-motion";

type GestureArgs = {
  measure: () => void;
  clampPan: (x: number, y: number, scale: number) => { x: number; y: number };
  zoomAt: (clientX: number, clientY: number, next: number) => void;
  zoomToggleAt: (clientX: number, clientY: number) => void;
  sc: MotionValue<number>;
  tx: MotionValue<number>;
  ty: MotionValue<number>;
  step: (dir: 1 | -1) => void;
  imageCount: number;
};

/**
 * Tap to zoom, drag to pan, swipe to browse, pinch to zoom: one pointer model
 * for mouse and touch. Buttons opt out so their own clicks still land.
 */
export function useLightboxGestures({
  measure,
  clampPan,
  zoomAt,
  zoomToggleAt,
  sc,
  tx,
  ty,
  step,
  imageCount,
}: GestureArgs) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ startX: number; startY: number; pinchDist: number; moved: boolean } | null>(null);
  // Unified mouse + touch gestures on the stage:
  // tap on image = zoom toggle · drag = pan (zoomed) or swipe (fit) ·
  // two pointers = pinch zoom. Buttons opt out via closest("button").
  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    measure();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      gesture.current = { startX: e.clientX, startY: e.clientY, pinchDist: 0, moved: false };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        startX: e.clientX,
        startY: e.clientY,
        pinchDist: Math.hypot(a.x - b.x, a.y - b.y),
        moved: true,
      };
    }
  };

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pointers.current.get(e.pointerId);
    const g = gesture.current;
    if (!p || !g) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.pinchDist > 0 && dist > 0) {
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, sc.get() * (dist / g.pinchDist));
        g.pinchDist = dist;
      }
      return;
    }
    if (Math.abs(e.clientX - g.startX) + Math.abs(e.clientY - g.startY) > 6) g.moved = true;
    if (sc.get() > 1.01) {
      const { x, y } = clampPan(tx.get() + dx, ty.get() + dy, sc.get());
      tx.set(x);
      ty.set(y);
    }
  };

  const endStagePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 1) {
      // Pinch lifted with one finger still down — re-anchor to avoid a jump.
      const [rest] = [...pointers.current.values()];
      gesture.current = { startX: rest.x, startY: rest.y, pinchDist: 0, moved: true };
      return;
    }
    if (!wasSingle) return;
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    const totalDx = e.clientX - g.startX;
    const totalDy = e.clientY - g.startY;
    if (!g.moved) {
      // Tap on the image toggles zoom at the tap point; elsewhere is a no-op
      // (backdrop clicks still bubble up to close the lightbox).
      if ((e.target as HTMLElement).closest("img")) zoomToggleAt(e.clientX, e.clientY);
    } else if (
      sc.get() <= 1.01 &&
      imageCount > 1 &&
      Math.abs(totalDx) > 40 &&
      Math.abs(totalDx) > Math.abs(totalDy) * 1.5
    ) {
      step(totalDx < 0 ? 1 : -1);
    }
  };

  return { onStagePointerDown, onStagePointerMove, endStagePointer };
}
