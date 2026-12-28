import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import type { Project } from "@/data/projects";
import { FullscreenHint } from "./FullscreenHint";
import { ProjectImage } from "./ProjectImage";
import { MEDIA_SIZES, demoHost, plateId } from "./project-meta";

/**
 * A card's media panel: the browser chrome on web work, the cover on its plate,
 * and the fullscreen entry. It owns the plate handoff to the case sheet, so the
 * card shell stays a layout.
 */
export function ProjectCardMedia({
  project,
  isWeb,
  selected,
  onFullscreen,
}: {
  project: Project;
  isWeb: boolean;
  /** True while this project's case sheet is open — see the plate handoff note. */
  selected: boolean;
  onFullscreen: (p: Project) => void;
}) {
  const { plateTransition } = useMotionVariants();
  const [coverW, coverH] = project.coverAspect;
  const plateImageClass = "h-full w-full [&_img]:object-contain sm:[&_img]:object-cover";

  return (
    <div
      className={cn(
        "relative flex shrink-0 flex-col overflow-hidden border-border/50",
        // Below `sm` the panel is its own row, so it needs a height of its
        // own: the CSS var carries the source's ratio, and `aspect-[var(--media-aspect)]`
        // resolves it. From `sm` up the card is a row, so the panel takes
        // the card's full height instead (`sm:h-auto` + `sm:self-stretch`
        // drop the ratio) and the cover fills it — the square
        // `enjez-mobile` cover included, which otherwise sat 224 tall in a
        // 400 tall card and left a 176px dead band beneath it.
        isWeb
          ? "w-full border-b bg-secondary/20"
          : "aspect-[var(--media-aspect)] w-full self-start border-b bg-secondary/20 sm:aspect-auto sm:h-auto sm:w-56 sm:self-stretch sm:border-b-0 sm:border-r",
      )}
      style={isWeb ? undefined : ({ "--media-aspect": `${coverW} / ${coverH}` } as React.CSSProperties)}
    >
      {/* Browser chrome, the same frame the case sheet uses — it says
          "this is a website" before the crop says anything. */}
      {isWeb && (
        <div
          className="flex shrink-0 items-center gap-1.5 border-b border-border/50 bg-secondary/30 px-3 py-2"
          aria-hidden="true"
        >
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="ml-1.5 truncate rounded-md bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
            {demoHost(project.demo)}
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={() => onFullscreen(project)}
        aria-label={`Open ${project.title} screenshots in fullscreen`}
        title="Open fullscreen gallery"
        className={cn(
          // `flex-1` claims the panel's leftover height (the panel is a
          // column), and `items-stretch` keeps the plate full-height on
          // the row layout — together the plate is the panel's full box,
          // so `object-cover` fills it. The old `items-center` with no
          // grow pinned a shorter source to the middle, leaving the band.
          "group relative flex w-full flex-1 cursor-zoom-in items-stretch overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60",
          // Web sets its own height from the banner's aspect.
          isWeb && "aspect-video",
        )}
      >
        {/* PLATE HANDOFF — a `layoutId` must identify exactly one element at
            a time. While this project's case sheet is open, the viewer's
            plate is the leader; the card keeps a plain (unprojected) plate
            so framer sees the element leave the index and land in the
            sheet, rather than choosing between two live nodes. */}
        {selected ? (
          // `contents` keeps the plate's own box (and the image's aspect
          // with it) in flow — a wrapper with `absolute inset-0` collapsed
          // the tile to 1px, because an absolutely positioned child adds
          // no height to its parent.
          <div className="contents">
            <ProjectImage
              src={project.coverImage}
              alt={`${project.title} cover preview`}
              sizes={MEDIA_SIZES}
              className={plateImageClass}
            />
          </div>
        ) : (
          <motion.div
            layoutId={plateId(project.slug)}
            transition={plateTransition}
            className={plateImageClass}
          >
            <ProjectImage
              src={project.coverImage}
              alt={`${project.title} cover preview`}
              sizes={MEDIA_SIZES}
              className={cn(
                // Match the plate: `contain` while stacked, `cover` on the
                // row layout. Without the `sm:` half this inner rule sat
                // closer to the <img> than the plate's and won, so a square
                // cover stayed 1:1 inside a full-height panel.
                "h-full w-full [&_img]:object-contain sm:[&_img]:object-cover",
                "group-hover:[&_img]:scale-[1.03] [&_img]:transition-transform [&_img]:duration-300",
              )}
            />
          </motion.div>
        )}
        {/* Hover / focus hint — mirrors the inline viewer */}
        <FullscreenHint className={isWeb ? "flex" : "hidden sm:flex"} />
      </button>
    </div>
  );
}
