import { useCallback, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";

/**
 * The fullscreen stage's zoom and pan.
 *
 * Geometry is measured once per gesture rather than on every pointermove, and
 * pan is clamped from that cache, so a drag never forces a layout.
 */
export function useLightboxZoom() {
  // Pan/zoom view as motion values — gestures stay at 60fps without re-renders;
  // `zoomed` mirrors scale only for UI (icons, hints, cursor).
  const [zoomed, setZoomed] = useState(false);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const sc = useMotionValue(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  /**
   * PERFORMANCE: pan/zoom used to call `img.offsetWidth`, `stage.clientWidth`
   * and `stage.getBoundingClientRect()` on every pointermove / wheel tick —
   * i.e. 3–5 forced synchronous layouts per frame. Measured once per gesture
   * start (and on resize / image load) instead.
   */
  const metrics = useRef({ imgW: 0, imgH: 0, stageW: 0, stageH: 0, left: 0, top: 0, width: 0, height: 0 });

  const measure = useCallback(() => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return;
    const rect = stage.getBoundingClientRect();
    metrics.current = {
      imgW: img.offsetWidth,
      imgH: img.offsetHeight,
      stageW: stage.clientWidth,
      stageH: stage.clientHeight,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, []);

  /** Measure only when the cache is still empty (e.g. a wheel before `onLoad`). */
  const ensureMeasured = useCallback(() => {
    if (metrics.current.imgW === 0 || metrics.current.width === 0) measure();
    return metrics.current;
  }, [measure]);

  const resetView = useCallback(() => {
    tx.set(0);
    ty.set(0);
    sc.set(1);
    setZoomed(false);
  }, [sc, tx, ty]);

  // Clamp pan so the image edge never leaves the stage (cached metrics — no layout reads).
  const clampPan = useCallback((x: number, y: number, s: number) => {
    const { imgW, imgH, stageW, stageH } = metrics.current;
    if (!imgW || !imgH) return { x, y };
    const maxX = Math.max(0, (imgW * s - stageW) / 2);
    const maxY = Math.max(0, (imgH * s - stageH) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }, []);

  // Zoom keeping the point under (clientX, clientY) fixed — cursor/pinch anchored.
  const zoomAt = useCallback(
    (clientX: number, clientY: number, next: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const s = Math.min(4, Math.max(1, next));
      const prev = sc.get();
      if (s === prev) return;
      const r = ensureMeasured();
      const mx = clientX - r.left - r.width / 2;
      const my = clientY - r.top - r.height / 2;
      const k = s / prev;
      const o = { x: tx.get(), y: ty.get() };
      const { x, y } = clampPan(mx - (mx - o.x) * k, my - (my - o.y) * k, s);
      tx.set(x);
      ty.set(y);
      sc.set(s);
      setZoomed(s > 1.01);
    },
    [clampPan, ensureMeasured, sc, tx, ty],
  );

  const zoomToggleAt = useCallback(
    (clientX: number, clientY: number) => {
      zoomAt(clientX, clientY, sc.get() > 1.01 ? 1 : 2);
    },
    [sc, zoomAt],
  );

  const zoomToggleCenter = useCallback(() => {
    const r = ensureMeasured();
    zoomToggleAt(r.left + r.width / 2, r.top + r.height / 2);
  }, [ensureMeasured, zoomToggleAt]);

  return {
    stageRef,
    imgRef,
    tx,
    ty,
    sc,
    zoomed,
    measure,
    resetView,
    clampPan,
    zoomAt,
    zoomToggleAt,
    zoomToggleCenter,
  };
}
