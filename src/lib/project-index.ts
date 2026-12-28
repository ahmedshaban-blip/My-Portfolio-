import { flutterProjects, frontendProjects, type Project } from "@/data/projects";

export const ALL_PROJECTS: Project[] = [...flutterProjects, ...frontendProjects];

export type TabValue = "flutter" | "frontend";

export function isTabValue(value: string | null): value is TabValue {
  return value === "flutter" || value === "frontend";
}

/** slug -> owning tab, built once — avoids a linear scan per lookup. */
const PROJECT_TAB_BY_SLUG: ReadonlyMap<string, TabValue> = new Map(
  ALL_PROJECTS.map((p) => [
    p.slug,
    flutterProjects.some((f) => f.slug === p.slug) ? "flutter" : "frontend",
  ]),
);

const PROJECT_BY_SLUG: ReadonlyMap<string, Project> = new Map(
  ALL_PROJECTS.map((p) => [p.slug, p]),
);

export function tabOfProject(project: Project): TabValue {
  return PROJECT_TAB_BY_SLUG.get(project.slug) ?? "frontend";
}

export function projectBySlug(slug: string | null): Project | null {
  if (!slug) return null;
  return PROJECT_BY_SLUG.get(slug) ?? null;
}

