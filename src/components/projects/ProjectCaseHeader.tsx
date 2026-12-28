import { Globe, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Project } from "@/data/projects";

/** The case sheet's masthead: what it is, who built it, and the three facts. */
export function ProjectCaseHeader({ project }: { project: Project }) {
  return (
    <DialogHeader className="shrink-0 px-6 pt-6 text-left md:px-8 md:pt-7">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="gap-1.5 rounded-full border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-accent-strong"
        >
          {project.kind === "mobile" ? <Smartphone size={13} aria-hidden="true" /> : <Globe size={13} aria-hidden="true" />}
          {project.kind === "mobile" ? "Mobile App" : "Web App"}
        </Badge>
        <Badge
          variant="outline"
          className="rounded-full border-border/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
        >
          {project.role}
        </Badge>
        {project.demoKind === "play" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Live on store
          </span>
        )}
      </div>
      <DialogTitle className="mb-3 break-words pr-8 text-xl font-bold leading-tight tracking-tight text-foreground md:text-3xl">
        {project.title}
      </DialogTitle>
      <DialogDescription className="break-words text-sm leading-relaxed text-muted-foreground md:text-base">
        {project.description}
      </DialogDescription>
      <dl className="mt-5 grid grid-cols-3 divide-x divide-border/40 overflow-hidden rounded-lg border border-border/50">
        <div className="px-4 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Platform</dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">{project.kind === "mobile" ? "Mobile" : "Web"}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Role</dt>
          <dd className="mt-1 truncate text-sm font-semibold text-foreground" title={project.role}>{project.role}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Screens</dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">{Math.max(project.screenshots.length, 1)}</dd>
        </div>
      </dl>
    </DialogHeader>
  );
}
