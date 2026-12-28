import { AnimatePresence, motion } from "framer-motion";
import { Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContentStatic } from "@/components/ui/dialog";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import type { Project } from "@/data/projects";
import { DialogFeatures } from "./DialogFeatures";
import { DialogTechStack } from "./DialogTechStack";
import { GalleryStrip } from "./GalleryStrip";
import { InlineViewer } from "./InlineViewer";
import { ProjectCaseHeader } from "./ProjectCaseHeader";
import { WebGalleryStrip } from "./WebGalleryStrip";
import { DEMO_META } from "./project-meta";

/**
 * One project's case sheet. It owns the viewer and the two galleries; the
 * fullscreen lightbox is mounted by the section, above it.
 */
export function ProjectCaseDialog({
  open,
  selected,
  viewerIndex,
  lightbox,
  reducedMotion,
  onOpenChange,
  onIndex,
  onCloseLightbox,
  onExpand,
}: {
  open: boolean;
  selected: Project | null;
  viewerIndex: number;
  lightbox: boolean;
  reducedMotion: boolean;
  onOpenChange: (open: boolean) => void;
  onIndex: (index: number) => void;
  onCloseLightbox: () => void;
  onExpand: () => void;
}) {
  const { sheetTransition } = useMotionVariants();
  return (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <AnimatePresence>
      {open && selected && (
        <DialogContentStatic
          className="modern-card flex max-h-[90vh] w-full max-w-[95vw] flex-col gap-0 overflow-hidden border-border/60 bg-card p-0 md:max-w-4xl"
          onPointerDownOutside={(e) => {
            // The fullscreen lightbox lives in a body portal, outside this
            // content — don't let Radix dismiss the details while it's open.
            if (lightbox) e.preventDefault();
          }}
          onFocusOutside={(e) => {
            // The lightbox moves focus to its own controls (e.g. autofocus
            // on close) — keep the details mounted underneath it.
            if (lightbox) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            // Esc closes the lightbox first; the details only after it's gone.
            if (lightbox) {
              e.preventDefault();
              onCloseLightbox();
            }
          }}
        >
          <motion.div
            key={selected.slug}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={sheetTransition}
            className="flex min-h-0 min-w-0 flex-1 flex-col"
          >
          <ProjectCaseHeader project={selected} />

            <div className="min-h-0 min-w-0 flex-1 space-y-6 overflow-y-auto px-6 py-6 md:space-y-8 md:px-8">
              <div className="min-w-0">
                <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-primary">
                  {selected.kind === "mobile" && selected.screenshots.length > 1
                    ? "Screens"
                    : selected.kind === "web" && selected.screenshots.length > 1
                      ? "Website Screens"
                    : "Preview"}
                </h4>
                <InlineViewer
                  project={selected}
                  index={viewerIndex}
                  onIndex={onIndex}
                  onExpand={onExpand}
                  reducedMotion={reducedMotion}
                />
                {selected.kind === "mobile" ? (
                  <GalleryStrip
                    project={selected}
                    activeIndex={viewerIndex}
                    onSelect={onIndex}
                  />
                ) : (
                  <WebGalleryStrip
                    project={selected}
                    activeIndex={viewerIndex}
                    onSelect={onIndex}
                  />
                )}
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                <DialogTechStack project={selected} />
                <DialogFeatures project={selected} />
              </div>
            </div>

            <div className="flex shrink-0 flex-row gap-3 border-t border-border/30 px-6 py-4 md:px-8">
              {(() => {
                const meta = DEMO_META[selected.demoKind];
                return (
                  <Button
                    className="h-11 min-w-0 flex-1 rounded-full bg-primary text-sm text-primary-foreground shadow-md shadow-primary/20 transition-interaction duration-300 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30"
                    asChild
                  >
                    <a href={selected.demo} target="_blank" rel="noopener noreferrer">
                      <meta.Icon size={14} className="mr-2 shrink-0" />{" "}
                      <span className="truncate">{meta.label}</span>
                    </a>
                  </Button>
                );
              })()}
              <Button
                variant="outline"
                className="h-11 min-w-0 flex-1 rounded-full border-border/50 text-sm transition-colors duration-300 hover:border-primary/50 hover:bg-primary/15 hover:text-accent-strong"
                asChild
              >
                <a href={selected.github} target="_blank" rel="noopener noreferrer">
                  <Github size={14} className="mr-2 shrink-0" />{" "}
                  <span className="truncate">Source Code</span>
                </a>
              </Button>
            </div>
          </motion.div>
        </DialogContentStatic>
      )}
    </AnimatePresence>
  </Dialog>
  );
}
