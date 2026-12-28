import { memo } from "react";
import { Check } from "lucide-react";
import type { Project } from "@/data/projects";

export const DialogFeatures = memo(function DialogFeatures({ project }: { project: Project }) {
  return (
    <div className="min-w-0">
      <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-primary">
        Key Features
      </h4>
      <ul className="grid min-w-0 grid-cols-1 gap-2.5">
        {project.features.map((f) => (
          <li
            key={f}
            className="flex min-w-0 items-start gap-2.5 text-sm leading-snug text-muted-foreground"
          >
            <Check size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /> {f}
          </li>
        ))}
      </ul>
    </div>
  );
});

