import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/data/projects";

/** Static dialog sections — memoized so viewerIndex steps skip re-render. JSX identical. */
export const DialogTechStack = memo(function DialogTechStack({ project }: { project: Project }) {
  return (
    <div className="min-w-0">
      <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-primary">
        Tech Stack
      </h4>
      <div className="flex min-w-0 flex-wrap gap-2">
        {project.techStack?.map((t) => (
          <Badge
            key={t}
            variant="outline"
            className="cursor-default rounded-full border-border/40 bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors duration-200 hover:border-primary/40 hover:bg-primary/15 hover:text-accent-strong"
          >
            {t}
          </Badge>
        ))}
      </div>
    </div>
  );
});

