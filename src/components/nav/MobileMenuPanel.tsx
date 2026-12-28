import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { easeArrival } from "@/lib/animation-variants";
import { useMotionTokens } from "@/hooks/useMotionTokens";

export interface NavItem {
  name: string;
  href: string;
}

/**
 * 03 — the mobile sheet opens from the bar.
 *
 * Today the panel fades in as one block with an 8px slide, so it reads as a
 * separate surface floating over the page. It now unrolls from the edge it
 * hangs off (a clip-path from the top), and the links land in reading order,
 * so it reads as the same navigation unfolding.
 *
 * Calm drops the stagger to 0ms and keeps a short wipe; reduced motion keeps
 * the state change and drops the travel (tokens go to 1ms / 0px).
 */
export function MobileMenuPanel({
  items,
  activeId,
  onNavigate,
  children,
}: {
  items: NavItem[];
  activeId: string;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  const t = useMotionTokens();

  const sheet: Variants = {
    hidden: { clipPath: "inset(0% 0% 100% 0%)", opacity: 0 },
    visible: {
      clipPath: "inset(0% 0% 0% 0%)",
      opacity: 1,
      transition: {
        duration: t.sheetIn,
        ease: easeArrival,
        staggerChildren: t.stagger,
        delayChildren: t.stagger,
      },
    },
    exit: {
      clipPath: "inset(0% 0% 100% 0%)",
      opacity: 0,
      transition: { duration: t.sheetOut, ease: "easeIn" },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: t.distance / 2 },
    visible: { opacity: 1, y: 0, transition: { duration: t.move, ease: easeArrival } },
  };

  return (
    <motion.div
      variants={sheet}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute inset-x-0 top-full z-[110] max-h-[calc(100dvh-5rem)] origin-top overflow-y-auto border-b border-border/70 bg-background/95 px-6 py-5 shadow-2xl backdrop-blur-md md:hidden"
      id="mobile-nav-menu"
    >
      <div className="flex flex-col gap-2">
        {items.map((link) => {
          const isActive = activeId === link.href.slice(1);
          return (
            <motion.a
              key={link.name}
              variants={item}
              href={link.href}
              className={cn(
                "rounded-lg py-2.5 text-center text-base font-semibold transition-colors",
                isActive
                  ? "bg-primary/10 text-accent-strong"
                  : "text-foreground hover:bg-secondary/50 hover:text-accent-strong",
              )}
              onClick={onNavigate}
            >
              {link.name}
            </motion.a>
          );
        })}
        <motion.div variants={item}>{children}</motion.div>
      </div>
    </motion.div>
  );
}
