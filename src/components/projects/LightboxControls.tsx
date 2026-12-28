import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The bottom bar: thumb-reach arrows and dots on a phone, a hint line on a
 * desktop. Dots jump straight to an image and start at fit size.
 */
export function LightboxControls({
  images,
  safeIndex,
  zoomed,
  onStep,
  onIndex,
  resetView,
}: {
  images: string[];
  safeIndex: number;
  zoomed: boolean;
  onStep: (dir: 1 | -1) => void;
  onIndex: (index: number) => void;
  resetView: () => void;
}) {
  return (
    <div
      className="flex shrink-0 flex-col items-center gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2"
      onClick={(e) => e.stopPropagation()}
    >
      {images.length > 1 && (
        <>
          {/* Mobile arrows */}
          <div className="flex items-center gap-3 sm:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous image"
              onClick={() => onStep(-1)}
              className="h-12 w-12 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <ChevronLeft size={22} />
            </Button>
            <span className="min-w-16 text-center text-sm tabular-nums text-white/80" aria-live="polite">
              {safeIndex + 1} of {images.length}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next image"
              onClick={() => onStep(1)}
              className="h-12 w-12 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <ChevronRight size={22} />
            </Button>
          </div>
          {/* Dots */}
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Choose image">
            {images.map((imgSrc, i) => (
              <button
                key={imgSrc + i}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`Show image ${i + 1}`}
                onClick={() => {
                  resetView();
                  onIndex(i);
                }}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
                  i === safeIndex ? "w-7 bg-white" : "w-2.5 bg-white/35 hover:bg-white/60",
                )}
              />
            ))}
          </div>
        </>
      )}
      <p className="text-xs text-white/50">
        {zoomed ? (
          "Scroll / pinch to adjust · drag to pan · tap image to reset"
        ) : (
          <>
            <span className="hidden sm:inline">Scroll to zoom · tap image to zoom · arrows to browse · Esc to close</span>
            <span className="sm:hidden">Pinch or tap to zoom · swipe to browse</span>
          </>
        )}
      </p>
    </div>
  );
}
