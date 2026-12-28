import { useEffect, useRef } from "react";
import { AnimatePresence, useInView } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { sectionViewport } from "@/lib/animation-variants";
import { useAnimationContext } from "@/hooks/useAnimationContext";
import { Lightbox } from "./Lightbox";
import { ProjectCaseDialog } from "./ProjectCaseDialog";
import { ProjectTabs } from "./ProjectTabs";
import { useProjectRoute } from "./use-project-route";

/** Featured Projects: the collections, the case sheet and the fullscreen stage. */
export function ProjectsSection() {
  const { reducedMotion } = useAnimationContext();
  const {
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
  } = useProjectRoute();
  // The tab area's one scroll trigger. It fires once for the section; the
  // panels animate from their own mount (see TabPanelReveal), so switching
  // tabs never waits for this to intersect again.
  const tabAreaRef = useRef<HTMLDivElement>(null);
  const sectionArrived = useInView(tabAreaRef, sectionViewport);
  const selectedImageCount = selected
    ? (selected.screenshots.length > 0 ? selected.screenshots.length : 1)
    : 0;

// Arrow-key browsing for the inline viewer; the listener is always cleaned up.
// When the lightbox is open it owns keyboard input (Esc / arrows) — skip here to avoid double-stepping.
useEffect(() => {
  if (!open || !selected || lightbox) return;
  const images = selected.screenshots.length > 0 ? selected.screenshots : [selected.coverImage];
  if (images.length <= 1) return;
  const count = images.length;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") setViewerIndex((i) => (i + 1) % count);
    else if (e.key === "ArrowLeft") setViewerIndex((i) => (i - 1 + count) % count);
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, [open, selected, selectedImageCount, lightbox]);

  return (
    <section id="projects" className="section-padding relative">
      <div className="container mx-auto px-4">
        {/* One content spine: every section shares the same 6xl width and
            gutter so the page reads as a single column of bands, not five
            differently-inset panels. */}
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-3xl md:mb-16">
            <SectionHeading
              eyebrow="Explore Now"
              title={
                <>
                  Featured <span className="text-gradient">Projects</span>
                </>
              }
              description="A selection of my work, from mobile architectures to web applications."
            />
          </div>

          <ProjectTabs
            tabsRef={tabAreaRef}
            arrived={sectionArrived}
            tab={tab}
            onTabChange={handleTabChange}
            reducedMotion={reducedMotion}
            selectedSlug={selected?.slug}
            onSelect={handleSelect}
            onFullscreen={handleFullscreen}
          />

          <ProjectCaseDialog
            open={open}
            selected={selected}
            viewerIndex={viewerIndex}
            lightbox={lightbox}
            reducedMotion={reducedMotion}
            onOpenChange={handleOpenChange}
            onIndex={setViewerIndex}
            onCloseLightbox={() => setLightbox(false)}
            onExpand={() => setLightbox(true)}
          />

            {/* Fullscreen lightbox portals to document.body (z-300) so it sits above the dialog (z-200). */}
            {/* It opens either from the details viewer or straight from a card cover (dialog stays closed). */}
            <AnimatePresence>
              {selected && lightbox && (
                <Lightbox
                  project={selected}
                  index={viewerIndex}
                  onIndex={setViewerIndex}
                  onClose={() => {
                    setLightbox(false);
                    // Direct-from-card mode leaves no dialog behind — drop the
                    // selection so a later deep-link starts clean.
                    if (!open) setSelected(null);
                  }}
                  reducedMotion={reducedMotion}
                />
              )}
            </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
