import { useCallback } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import type { Project } from "@/data/projects";
import { LightboxControls } from "./LightboxControls";
import { LightboxStage } from "./LightboxStage";
import { LightboxTopBar } from "./LightboxTopBar";
import { useLightboxGestures } from "./use-lightbox-gestures";
import { useLightboxSession } from "./use-lightbox-session";
import { useLightboxStageEffects } from "./use-lightbox-stage-effects";
import { useLightboxZoom } from "./use-lightbox-zoom";
import { useScreenshotBrowser } from "./use-screenshot-browser";

/**
 * Calm fullscreen lightbox — one image at full size.
 * Mobile: bottom control bar + swipe + dots, large 44px targets, safe-area aware.
 * Desktop: side arrows + keyboard (Esc / ← / →) + zoom toggle.
 */
export function Lightbox({
  project,
  index,
  onIndex,
  onClose,
  reducedMotion,
}: {
  project: Project;
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
  reducedMotion: boolean;
}) {
  const { stepTransition } = useMotionVariants();
  const { images, safeIndex, src, step: stepIndex } = useScreenshotBrowser(project, index, onIndex);
  const zoom = useLightboxZoom();

  // A new image starts at fit size, so stepping resets before it moves.
  const step = useCallback(
    (dir: 1 | -1) => {
      zoom.resetView();
      stepIndex(dir);
    },
    [stepIndex, zoom],
  );

  useLightboxStageEffects(zoom);
  const gestures = useLightboxGestures({
    measure: zoom.measure,
    clampPan: zoom.clampPan,
    zoomAt: zoom.zoomAt,
    zoomToggleAt: zoom.zoomToggleAt,
    sc: zoom.sc,
    tx: zoom.tx,
    ty: zoom.ty,
    step,
    imageCount: images.length,
  });
  useLightboxSession({ onClose, step, resetView: zoom.resetView, safeIndex });

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} fullscreen image ${safeIndex + 1} of ${images.length}`}
      // Radix modal Dialog sets `pointer-events: none` on <body> while open —
      // this portal lives outside the dialog, so re-enable events or every
      // button/wheel gesture inside the lightbox silently passes through.
      className="pointer-events-auto fixed inset-0 z-[300] flex flex-col bg-black/90"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={stepTransition}
      onClick={onClose}
    >
      <LightboxTopBar
        project={project}
        imageCount={images.length}
        safeIndex={safeIndex}
        zoomed={zoom.zoomed}
        onToggleZoom={zoom.zoomToggleCenter}
        onClose={onClose}
      />
      <LightboxStage
        project={project}
        imageCount={images.length}
        safeIndex={safeIndex}
        src={src}
        stageRef={zoom.stageRef}
        imgRef={zoom.imgRef}
        tx={zoom.tx}
        ty={zoom.ty}
        sc={zoom.sc}
        zoomed={zoom.zoomed}
        stepTransition={stepTransition}
        onStep={step}
        onStagePointerDown={gestures.onStagePointerDown}
        onStagePointerMove={gestures.onStagePointerMove}
        endStagePointer={gestures.endStagePointer}
        measure={zoom.measure}
      />
      <LightboxControls
        images={images}
        safeIndex={safeIndex}
        zoomed={zoom.zoomed}
        onStep={step}
        onIndex={onIndex}
        resetView={zoom.resetView}
      />
    </motion.div>,
    document.body,
  );
}
