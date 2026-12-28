import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Project } from "@/data/projects";
import { isTabValue, projectBySlug, tabOfProject, type TabValue } from "@/lib/project-index";

/**
 * The section's state, and the URL that carries it.
 *
 * `?tab=` and `?project=` are the only sources of truth on load, so a link
 * can open a collection or a single case sheet; everything after that is
 * written back with `replace`, which keeps the browser history clean and
 * never touches the scroll position.
 */
export function useProjectRoute() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<TabValue>(() => {
    const tabParam = searchParams.get("tab");
    if (isTabValue(tabParam)) return tabParam;
    const deepLinked = projectBySlug(searchParams.get("project"));
    return deepLinked ? tabOfProject(deepLinked) : "flutter";
  });
  const [selected, setSelected] = useState<Project | null>(() =>
    projectBySlug(searchParams.get("project")),
  );
  const [open, setOpen] = useState<boolean>(
    () => projectBySlug(searchParams.get("project")) !== null,
  );
  const [viewerIndex, setViewerIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  // Shareable, refresh-safe state via search params only — the `#projects` anchor is never touched.
  // `open` / `selected` / `tab` are intentionally NOT deps: this effect is the one
  // place that reconciles URL -> state, and reacting to state it writes would loop.
  // `reconciledSlug` mirrors the slug this effect last applied so an unrelated
  // search-param write (e.g. a tab switch) can't reset the open lightbox.
  const reconciledSlug = useRef<string | null>(null);
  useEffect(() => {
    const slugParam = searchParams.get("project");
    if (slugParam) {
      const found = projectBySlug(slugParam);
      if (!found) {
        const next = new URLSearchParams(searchParams);
        next.delete("project");
        setSearchParams(next, { replace: true });
        return;
      }
      if (reconciledSlug.current !== found.slug) {
        reconciledSlug.current = found.slug;
        setSelected(found);
        setViewerIndex(0);
        setLightbox(false);
      }
      setOpen(true);
      const owner = tabOfProject(found);
      setTab((prev) => (prev === owner ? prev : owner));
      if (searchParams.get("tab") !== owner) {
        const next = new URLSearchParams(searchParams);
        next.set("tab", owner);
        setSearchParams(next, { replace: true });
      }
      return;
    }
    reconciledSlug.current = null;
    setOpen(false);
    const tabParam = searchParams.get("tab");
    if (isTabValue(tabParam)) setTab((prev) => (prev === tabParam ? prev : tabParam));
  }, [searchParams, setSearchParams]);

  const handleTabChange = useCallback(
    (value: string) => {
      if (!isTabValue(value)) return;
      setTab(value);
      const next = new URLSearchParams(searchParams);
      next.set("tab", value);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const handleSelect = useCallback(
    (p: Project) => {
      const owner = tabOfProject(p);
      setSelected(p);
      setViewerIndex(0);
      setLightbox(false);
      setOpen(true);
      if (owner !== tab) setTab(owner);
      const next = new URLSearchParams(searchParams);
      next.set("tab", owner);
      next.set("project", p.slug);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams, tab],
  );

  // Open the fullscreen gallery straight from a card cover — no details dialog,
  // no URL change (ephemeral UI, same Lightbox component).
  const handleFullscreen = useCallback((p: Project) => {
    setSelected(p);
    setViewerIndex(0);
    setLightbox(true);
  }, []);

  const handleOpenChange = useCallback(
    (value: boolean) => {
      setOpen(value);
      if (!value) {
        setLightbox(false);
        const next = new URLSearchParams(searchParams);
        next.delete("project");
        setSearchParams(next, { replace: true });
      }
    },
    [searchParams, setSearchParams],
  );
  return {
    tab,
    selected,
    open,
    viewerIndex,
    lightbox,
    setViewerIndex,
    setLightbox,
    setSelected,
    handleTabChange,
    handleSelect,
    handleFullscreen,
    handleOpenChange,
  };
}
