import { motion } from "framer-motion";
import { Globe, Smartphone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabPanelReveal } from "@/components/animations/TabPanelReveal";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import { flutterProjects, frontendProjects, type Project } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import type { TabValue } from "@/lib/project-index";

/**
 * The two collections and their cards. The scroll trigger lives here, on the
 * tab root, and fires once; each panel then animates from its own mount, so a
 * switch lands its cards at once (see TabPanelReveal).
 */
export function ProjectTabs({
  tabsRef,
  arrived,
  tab,
  onTabChange,
  reducedMotion,
  selectedSlug,
  onSelect,
  onFullscreen,
}: {
  tabsRef: React.RefObject<HTMLDivElement>;
  arrived: boolean;
  tab: TabValue;
  onTabChange: (value: string) => void;
  reducedMotion: boolean;
  selectedSlug?: string;
  onSelect: (project: Project) => void;
  onFullscreen: (project: Project) => void;
}) {
  const { indexRuleTransition, staggerItem } = useMotionVariants();
  return (
    <Tabs ref={tabsRef} value={tab} onValueChange={onTabChange} className="w-full">
      <div className="mb-10 flex justify-center overflow-x-auto pb-2 md:mb-12">
        {/* One bordeaux rule travels between the collections. The same
            shared-element mechanism as the navbar indicator, so the two
            read as one instrument measuring the page. */}
        <TabsList className="inline-flex h-12 rounded-full border border-border/70 bg-transparent p-1">
          <TabsTrigger
            value="flutter"
            className="relative rounded-full px-6 text-sm font-semibold transition-colors data-[state=active]:text-primary-foreground md:px-8 md:text-base"
          >
            {tab === "flutter" && (
              <motion.span
                layoutId="projects-index-rule"
                className="absolute inset-0 rounded-full bg-primary"
                transition={indexRuleTransition}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Smartphone size={14} aria-hidden="true" />
              Mobile <span className="hidden sm:inline">({flutterProjects.length})</span>
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="frontend"
            className="relative rounded-full px-6 text-sm font-semibold transition-colors data-[state=active]:text-primary-foreground md:px-8 md:text-base"
          >
            {tab === "frontend" && (
              <motion.span
                layoutId="projects-index-rule"
                className="absolute inset-0 rounded-full bg-primary"
                transition={indexRuleTransition}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Globe size={14} aria-hidden="true" />
              Web <span className="hidden sm:inline">({frontendProjects.length})</span>
            </span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* The section reveals once, on its own trigger (`sectionArrived`);
          each panel animates from its own mount, so a tab switch lands
          its cards at once. A panel that relied on its own intersection
          stayed at opacity 0 whenever the freshly mounted grid was only
          a sliver inside the viewport. */}
      <TabsContent value="flutter" key="flutter" asChild>
        <TabPanelReveal
          arrived={arrived}
          reducedMotion={reducedMotion}
          className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2"
        >
          {flutterProjects.map((project, index) => (
            <motion.div key={project.slug} variants={staggerItem} className="flex flex-col self-stretch min-h-0">
              <ProjectCard
                project={project}
                isFlutter={true}
                reducedMotion={reducedMotion}
                selected={selectedSlug === project.slug}
                onSelect={onSelect}
                onFullscreen={onFullscreen}
              />
            </motion.div>
          ))}
        </TabPanelReveal>
      </TabsContent>

      <TabsContent value="frontend" key="frontend" asChild>
        <TabPanelReveal
          arrived={arrived}
          reducedMotion={reducedMotion}
          className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2"
        >
          {frontendProjects.map((project, index) => (
            <motion.div key={project.slug} variants={staggerItem} className="flex flex-col self-stretch min-h-0">
              <ProjectCard
                project={project}
                isFlutter={false}
                reducedMotion={reducedMotion}
                selected={selectedSlug === project.slug}
                onSelect={onSelect}
                onFullscreen={onFullscreen}
              />
            </motion.div>
          ))}
        </TabPanelReveal>
      </TabsContent>
    </Tabs>
  );
}
