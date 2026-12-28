import { motion, type MotionValue, type Transition } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "@/data/projects";

/**
 * The image stage: the screenshot on its motion values, the arrows beside it,
 * and the pointer surface the gestures are attached to.
 */
export function LightboxStage({
  project,
  imageCount,
  safeIndex,
  src,
  stageRef,
  imgRef,
  tx,
  ty,
  sc,
  zoomed,
  stepTransition,
  onStep,
  onStagePointerDown,
  onStagePointerMove,
  endStagePointer,
  measure,
}: {
  project: Project;
  imageCount: number;
  safeIndex: number;
  src: string;
  stageRef: React.RefObject<HTMLDivElement>;
  imgRef: React.RefObject<HTMLImageElement>;
  tx: MotionValue<number>;
  ty: MotionValue<number>;
  sc: MotionValue<number>;
  zoomed: boolean;
  stepTransition: Transition;
  onStep: (dir: 1 | -1) => void;
  onStagePointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  endStagePointer: (e: React.PointerEvent<HTMLDivElement>) => void;
  measure: () => void;
}) {
  return (
    <div
      ref={stageRef}
      className="relative flex min-h-0 flex-1 touch-none select-none items-center justify-center overflow-hidden px-3 sm:px-14"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={onStagePointerDown}
      onPointerMove={onStagePointerMove}
      onPointerUp={endStagePointer}
      onPointerCancel={endStagePointer}
    >
      {imageCount > 1 && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous image"
          onClick={() => onStep(-1)}
          className="absolute left-2 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white sm:flex md:left-4"
        >
          <ChevronLeft size={22} />
        </Button>
      )}
      <motion.img
        key={src}
        ref={imgRef}
        src={src}
        alt={`${project.title} fullscreen screenshot ${safeIndex + 1}`}
        draggable={false}
        decoding="async"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={stepTransition}
        style={{ x: tx, y: ty, scale: sc, touchAction: "none", cursor: zoomed ? "zoom-out" : "zoom-in" }}
        title="Tap to zoom · scroll or pinch to zoom · drag to pan"
        onLoad={measure}
        className="h-auto max-h-[68vh] w-auto max-w-[92vw] select-none rounded-2xl border border-white/15 bg-black object-contain shadow-2xl sm:max-h-[74vh] md:max-h-[78vh] md:max-w-[78vw]"
      />
      {imageCount > 1 && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next image"
          onClick={() => onStep(1)}
          className="absolute right-2 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white sm:flex md:right-4"
        >
          <ChevronRight size={22} />
        </Button>
      )}
    </div>
  );
}
