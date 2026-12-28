import { memo } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { ProjectImage } from "./ProjectImage";

export const GalleryStrip = memo(function GalleryStrip({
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
      aria-label={`${project.title} screenshots`}
    >
      {project.screenshots.map((src, i) => {
        const active = i === activeIndex;
        return (
          <figure key={src} role="listitem" className="w-40 shrink-0 snap-start md:w-48">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Show screenshot ${i + 1} of ${project.title}`}
              aria-current={active}
              className={cn(
                "block w-full overflow-hidden rounded-2xl border bg-secondary/30 shadow-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary/60 ring-2 ring-primary/30" : "border-border/60 hover:border-primary/50",
              )}
            >
              <span className="flex justify-center border-b border-border/40 py-1.5" aria-hidden="true">
                <span className="h-1 w-8 rounded-full bg-border" />
              </span>
              <ProjectImage
                src={src}
                alt={`${project.title} screenshot ${i + 1}`}
                className="aspect-[9/16]"
              />
            </button>
            <figcaption className="mt-2 line-clamp-2 text-xs leading-snug text-muted-foreground">
              {project.features.length > 0
                ? project.features[i % project.features.length]
                : `Screenshot ${i + 1}`}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
});

