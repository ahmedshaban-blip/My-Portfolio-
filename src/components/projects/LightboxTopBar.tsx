import { X, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "@/data/projects";

/** The fullscreen stage's title bar: which image, zoom, and the way out. */
export function LightboxTopBar({
  project,
  imageCount,
  safeIndex,
  zoomed,
  onToggleZoom,
  onClose,
}: {
  project: Project;
  imageCount: number;
  safeIndex: number;
  zoomed: boolean;
  onToggleZoom: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white/90">
        {project.title}
        {imageCount > 1 && (
          <span className="ml-2 font-normal tabular-nums text-white/60">
            {safeIndex + 1} / {imageCount}
          </span>
        )}
      </p>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleZoom}
        aria-label={zoomed ? "Zoom out" : "Zoom in"}
        aria-pressed={zoomed}
        className="h-11 w-11 shrink-0 rounded-full text-white hover:bg-white/15 hover:text-white"
      >
        {zoomed ? <ZoomOut size={19} /> : <ZoomIn size={19} />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        aria-label="Close fullscreen"
        autoFocus
        className="h-11 w-11 shrink-0 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
      >
        <X size={20} />
      </Button>
    </div>
  );
}
