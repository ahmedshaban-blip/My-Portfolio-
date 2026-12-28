import { memo, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { MEDIA_SIZES } from "./project-meta";

/** CLS-safe image with skeleton + graceful fallback. */
export const ProjectImage = memo(function ProjectImage({
  src,
  alt,
  className,
  eager = false,
  sizes = MEDIA_SIZES,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Brand placeholder (e.g. flutter-cover.svg): full-bleed object-cover would
  // crop/zoom the logo badly — render it centered at a proper size instead.
  if (src.endsWith(".svg")) {
    return (
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/15 via-secondary/40 to-accent/10",
          className,
        )}
      >
        {failed ? (
          <button
            type="button"
            onClick={() => setFailed(false)}
            aria-label={`Retry loading ${alt}`}
            className="relative flex flex-col items-center gap-2 rounded-xl p-4 text-muted-foreground transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <ImageOff size={24} aria-hidden="true" />
            <span className="text-xs font-medium underline underline-offset-4">Tap to retry</span>
          </button>
        ) : (
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            onError={() => setFailed(true)}
            className="relative h-32 w-32 object-contain drop-shadow-lg sm:h-40 sm:w-40"
          />
        )}
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-secondary/50", className)}>
      {!loaded && !failed && (
        // PERFORMANCE: a static placeholder — `animate-pulse` kept an infinite
        // compositor animation alive for every card whose image had not loaded
        // (up to 10 offscreen cards, forever).
        <div className="absolute inset-0 bg-secondary/70" aria-hidden="true" />
      )}
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-secondary/60 px-4 text-center text-muted-foreground">
          <ImageOff size={20} aria-hidden="true" />
          <span className="text-xs font-medium">Preview unavailable</span>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setLoaded(false);
            }}
            aria-label={`Retry loading ${alt}`}
            className="rounded-full border border-border/60 bg-background/80 px-3 py-1 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            Retry
          </button>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchpriority={eager ? "high" : "low"}
          sizes={sizes}
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "h-full w-full object-contain",
            !loaded && "opacity-0",
          )}
        />
      )}
    </div>
  );
});

