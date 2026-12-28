import { memo } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { ProjectImage } from "./ProjectImage";

export const WebGalleryStrip = memo(function WebGalleryStrip({
  project,
  activeIndex,
  onSelect,
}: {
  project: Project;
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  if (project.screenshots.length <= 1) return null;

  return (
    <div
      className="flex w-full min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto px-0.5 pb-3 pt-4"
      role="list"
      aria-label={`${project.title} page screenshots`}
    >
      {project.screenshots.map((src, i) => {
        const active = i === activeIndex;
        return (
          <figure key={src} role="listitem" className="w-72 shrink-0 snap-start md:w-80">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Show page screenshot ${i + 1} of ${project.title}`}
              aria-current={active}
              className={cn(
                "block w-full overflow-hidden rounded-2xl border bg-background shadow-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary/60 ring-2 ring-primary/30"
                  : "border-border/60 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg",
              )}
            >
              <span className="flex items-center gap-1.5 border-b border-border/40 bg-secondary/40 px-3 py-2" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-border" />
                <span className="h-2 w-2 rounded-full bg-border" />
                <span className="h-2 w-2 rounded-full bg-border" />
                <span className="ml-2 truncate rounded-md bg-background px-2 py-0.5 text-[10px] text-muted-foreground">
                  Page {i + 1}
                </span>
              </span>
              <ProjectImage
                src={src}
                alt={`${project.title} page screenshot ${i + 1}`}
                className="aspect-video"
              />
            </button>
            <figcaption className="mt-2 line-clamp-2 text-xs leading-snug text-muted-foreground">
              {i === 0 ? "Landing page" : `Captured page ${i + 1}`}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
});

