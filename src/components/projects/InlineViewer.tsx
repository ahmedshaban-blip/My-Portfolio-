import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import type { Project } from "@/data/projects";
import { FullscreenHint } from "./FullscreenHint";
import { demoHost, plateId } from "./project-meta";
import { useScreenshotBrowser } from "./use-screenshot-browser";

/** Inline single-dialog viewer: preview image with fade, arrows, counter + fullscreen entry. */
export function InlineViewer({
  project,
  index,
  onIndex,
  onExpand,
  reducedMotion,
}: {
  project: Project;
  index: number;
  onIndex: (index: number) => void;
  onExpand: () => void;
  reducedMotion: boolean;
}) {
  const { plateTransition, stepTransition } = useMotionVariants();
  const { images, safeIndex, src, step, direction } = useScreenshotBrowser(project, index, onIndex);
  const portrait = project.kind === "mobile";
  const touchX = useRef<number | null>(null);

  return (
    <figure className="min-w-0">
      <div
        className="overflow-hidden rounded-xl border border-border/60 bg-secondary/30 shadow-sm"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null || images.length <= 1) return;
          const dx = e.changedTouches[0]?.clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 24) return;
          step(dx < 0 ? 1 : -1);
        }}
      >
        {project.kind === "web" && (
          <div
            className="flex items-center gap-1.5 border-b border-border/40 bg-secondary/40 px-3 py-2"
            aria-hidden="true"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="ml-2 max-w-[16rem] truncate rounded-md bg-background px-2 py-0.5 text-xs text-muted-foreground">
              {demoHost(project.demo)}
            </span>
          </div>
        )}
        <div className={cn("relative", portrait && "flex items-center justify-center gap-2 p-4")}>
          {images.length > 1 && (
            <Button
              variant="outline"
              size="icon"
              aria-label={`Previous screenshot of ${project.title}`}
              onClick={() => step(-1)}
              className={cn(
                "shrink-0 rounded-full",
                !portrait && "absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-background/90",
              )}
            >
              <ChevronLeft size={18} />
            </Button>
          )}
          <motion.div
            layoutId={plateId(project.slug)}
            transition={plateTransition}
            className="relative min-w-0"
          >
            <button
              type="button"
              onClick={onExpand}
              aria-label={`Open ${project.title} screenshot ${safeIndex + 1} fullscreen`}
              title="Open fullscreen"
              className="group relative block min-w-0 cursor-zoom-in rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <motion.img
                key={src}
                src={src}
                alt={`${project.title} screenshot ${safeIndex + 1} of ${images.length}`}
                loading="eager"
                fetchpriority="high"
                decoding="async"
                draggable={false}
                initial={reducedMotion ? false : { opacity: 0, x: direction.current * 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={stepTransition}
                className={
                  src.endsWith(".svg")
                    ? "mx-auto h-40 w-40 object-contain p-6 drop-shadow-lg"
                    : portrait
                      ? "max-h-[46vh] w-auto max-w-full rounded-lg border border-border/40 object-contain"
                      : "aspect-video w-full object-cover object-top"
                }
              />
              <FullscreenHint className="flex rounded-lg" />
            </button>
          </motion.div>
          {images.length > 1 && (
            <Button
              variant="outline"
              size="icon"
              aria-label={`Next screenshot of ${project.title}`}
              onClick={() => step(1)}
              className={cn(
                "shrink-0 rounded-full",
                !portrait && "absolute right-3 top-1/2 z-10 -translate-y-1/2 bg-background/90",
              )}
            >
              <ChevronRight size={18} />
            </Button>
          )}
        </div>
      </div>
      <figcaption className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          {portrait
            ? "Tap image for fullscreen · swipe or arrows to browse."
            : "Click image for fullscreen · arrows to browse."}
        </span>
        {images.length > 1 && (
          <span aria-live="polite" className="shrink-0 tabular-nums">
            {safeIndex + 1} of {images.length}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
