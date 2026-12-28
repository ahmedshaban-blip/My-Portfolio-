import {
  ChevronRight,
  Github,
  Globe,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Project } from "@/data/projects";
import { CARD_ACTION } from "./project-meta";

/**
 * The copy half of a card: what the project is, what it is built with, and the
 * three ways out of it (the live thing, the case sheet, the source).
 */
export function ProjectCardDetails({
  project,
  isFlutter,
  onSelect,
}: {
  project: Project;
  isFlutter: boolean;
  onSelect: (p: Project) => void;
}) {
  return (
    <CardHeader className="relative z-10 flex flex-1 flex-col p-5 md:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={cn(
            "rounded-lg border p-2",
            isFlutter
              ? "border-primary/30 bg-primary/15 text-accent-strong"
              : "border-border/60 bg-secondary/40 text-foreground",
          )}
          aria-hidden="true"
        >
          {isFlutter ? <Smartphone size={16} /> : <Globe size={16} />}
        </span>
        <Badge
          variant="outline"
          className="rounded-full border-border/70 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
        >
          {project.role}
        </Badge>
      </div>

      {/* Reserved line heights: without them a one-line title sat above a
          two-line one, so every row beneath it (chips, actions) started
          at a different y across the row of cards. */}
      <CardTitle className="mb-2 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent-strong md:min-h-[2lh] md:text-xl">
        {project.title}
      </CardTitle>

      <CardDescription className="mb-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground md:min-h-[3lh]">
        {project.description}
      </CardDescription>

      <div className="mb-5 flex flex-wrap gap-2">
        {project.techStack.slice(0, 4).map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-border/60 px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
          >
            {tech}
          </span>
        ))}
        {project.techStack.length > 4 && (
          <span className="px-1 py-1 text-[10px] font-medium text-muted-foreground">
            +{project.techStack.length - 4}
          </span>
        )}
      </div>

      <div className="mt-auto space-y-2 border-t border-border/40 pt-4">
        {/* Primary action: leave for the real thing — the store listing, the
            live site, the video. Naming it as a verb rather than a
            destination ("Open in Play Store", not "Google Play") keeps it
            distinct from the sheet's own button, which does the same job
            with different words. */}
        {(() => {
          const meta = CARD_ACTION[project.demoKind];
          return (
            <Button
              className="h-11 min-h-[44px] w-full rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              asChild
            >
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${meta.label} — ${project.title}`}
              >
                <meta.Icon size={14} className="mr-2 shrink-0" aria-hidden="true" />
                <span className="truncate">{meta.label}</span>
              </a>
            </Button>
          );
        })()}

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-11 min-h-[44px] flex-1 rounded-full border-border/60 px-4 text-xs font-semibold transition-colors hover:border-primary/50 hover:bg-primary/15 hover:text-accent-strong"
            onClick={() => onSelect(project)}
          >
            View case <ChevronRight size={14} className="ml-1" aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="h-11 min-h-[44px] w-11 shrink-0 rounded-full border-border/60 transition-colors duration-200 hover:border-primary/50 hover:bg-primary/15 hover:text-accent-strong"
            asChild
          >
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.title} on GitHub`}
            >
              <Github size={14} />
            </a>
          </Button>
        </div>
      </div>
    </CardHeader>
  );
}
