import { memo } from "react";
import { Card } from "@/components/ui/card";
import { HoverCard } from "@/components/animations/HoverCard";
import { cn } from "@/lib/utils";
import type { Project } from "@/data/projects";
import { ProjectCardDetails } from "./ProjectCardDetails";
import { ProjectCardMedia } from "./ProjectCardMedia";

/**
 * One project in the index.
 *
 * PERFORMANCE: no cover is above the fold — the section itself is mounted only
 * when it approaches the viewport, so every cover loads lazily and nothing
 * competes with the hero LCP image.
 *
 * Web work gets a browser-framed banner above the copy; mobile work gets a
 * panel beside it once there is room.
 */
export const ProjectCard = memo(function ProjectCard({
  project,
  isFlutter,
  reducedMotion,
  selected,
  onSelect,
  onFullscreen,
}: {
  project: Project;
  isFlutter: boolean;
  reducedMotion: boolean;
  /** True while this project's case sheet is open — see the plate handoff note. */
  selected: boolean;
  onSelect: (p: Project) => void;
  onFullscreen: (p: Project) => void;
}) {
  const isWeb = project.kind === "web";

  return (
    <HoverCard scale={reducedMotion ? 1 : 1.02} className="flex w-full flex-1 flex-col self-stretch min-h-0">
      <article className="flex w-full min-h-0 flex-1 flex-col">
        <Card
          className={cn(
            "group flex flex-1 flex-col overflow-hidden rounded-xl border border-border/60 bg-card/50 transition-colors duration-300 hover:border-primary/60",
            !isWeb && "sm:flex-row",
          )}
        >
          <ProjectCardMedia
            project={project}
            isWeb={isWeb}
            selected={selected}
            onFullscreen={onFullscreen}
          />
          <ProjectCardDetails project={project} isFlutter={isFlutter} onSelect={onSelect} />
        </Card>
      </article>
    </HoverCard>
  );
});
