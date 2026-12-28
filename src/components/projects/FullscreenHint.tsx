import { Expand } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The "Fullscreen" pill that fades in over a cover on hover or keyboard focus.
 * The card and the case sheet's viewer show the same one; only the wrapper's
 * display differs, so the caller passes that in.
 */
export function FullscreenHint({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 items-center justify-center bg-foreground/0 opacity-0 transition-all duration-200 group-hover:bg-foreground/10 group-hover:opacity-100 group-focus-visible:opacity-100",
        className,
      )}
    >
      <span className="flex translate-y-1 items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-lg backdrop-blur transition-transform duration-200 group-hover:translate-y-0">
        <Expand size={14} /> Fullscreen
      </span>
    </span>
  );
}
