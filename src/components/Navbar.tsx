import { useEffect, useState, useRef } from "react";
import { Menu, X, Moon, Sun, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { CVReadMenu } from "@/components/cv/CVReadMenu";
import { MobileMenuPanel } from "@/components/nav/MobileMenuPanel";
import { NavArrivalRule } from "@/components/nav/NavArrivalRule";
import { NavProgress } from "@/components/nav/NavProgress";
import { MotionModeToggle } from "@/components/nav/MotionModeToggle";
import { useAnimationContext } from "@/hooks/useAnimationContext";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollSpy } from "@/hooks/use-scrollspy";
import { useMotionVariants } from "@/hooks/useMotionVariants";
import { identity } from "@/data/profile";

const ModeToggle = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/15">
        <span className="sr-only">Toggle theme</span>
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full hover:bg-primary/15 hover:text-accent-strong transition-interaction duration-300"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
};

const ReducedMotionToggle = () => {
  const { reducedMotion, toggleReducedMotion } = useAnimationContext();

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "rounded-full hover:bg-primary/15 hover:text-accent-strong transition-interaction duration-300",
        reducedMotion && "bg-primary/15 text-accent-strong",
      )}
      onClick={toggleReducedMotion}
      title={reducedMotion ? "Enable animations" : "Toggle reduced motion"}
    >
      <Eye className="h-[1.2rem] w-[1.2rem]" />
      <span className="sr-only">{reducedMotion ? "Enable animations" : "Toggle reduced motion"}</span>
    </Button>
  );
};

const sectionIds = ["home", "about", "skills", "projects", "experience", "contact"];

const links = [
  { name: "About me", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { reducedMotion } = useAnimationContext();
  const { springTransition } = useMotionVariants();
  const activeId = useScrollSpy(sectionIds);
  const scrollTick = useRef(false);
  /* 02: every deliberate navigation bumps this, and the rule plays once */
  const [arrival, setArrival] = useState(0);
  const announceArrival = () => setArrival((value) => value + 1);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollTick.current) return;
      scrollTick.current = true;
      requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 40);
        scrollTick.current = false;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* a deep link or a back/forward jump lands you somewhere too */
  useEffect(() => {
    const onHashChange = () => setArrival((value) => value + 1);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // The reference's Contact control: an inverted pill (ink ground, page-colour
  // label), which flips to black-on-white in light mode without a second style.
  const contactPill =
    "uv-press inline-flex h-9 items-center rounded-lg bg-foreground px-4 text-sm font-medium text-background hover:opacity-85";

  return (
    <header className="fixed inset-x-0 top-0 z-[100]">
      {/* PERFORMANCE: only paint properties transition. Animating `padding`
          (layout) for 500ms on a fixed header was the first-scroll jank. The bar
          is transparent over the hero and settles onto a blurred ground once the
          page moves, so the fan shows through at the top. */}
      <nav
        className={cn(
          "relative border-b transition-[background-color,border-color,box-shadow] duration-200",
          isScrolled
            ? "border-border/70 bg-background/95 shadow-[0_6px_22px_-14px_rgb(0_0_0/0.9)] backdrop-blur-md"
            : "border-transparent bg-transparent",
        )}
      >
        <NavProgress />
        <NavArrivalRule trigger={arrival} />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-[72px] items-center justify-between gap-4">
            {/* Wordmark: the reference's two-line lockup. */}
            <a
              href="#home"
              onClick={announceArrival}
              className="flex flex-col leading-none transition-opacity hover:opacity-80"
              aria-label={`${identity.name.display} — home`}
            >
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                {identity.name.first}
              </span>
              <span className="mt-1 text-[0.5rem] font-medium uppercase tracking-[0.45em] text-muted-foreground">
                {identity.name.last}
              </span>
            </a>

            {/* Desktop links with animated active indicator */}
            <div className="relative hidden items-center gap-7 lg:flex">
              {links.map((link) => {
                const isActive = activeId === link.href.slice(1);
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={announceArrival}
                    className={cn(
                      "relative py-1 text-sm font-medium tracking-wide transition-colors",
                      isActive ? "text-accent-strong" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {link.name}
                    {isActive && !reducedMotion && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-primary"
                        transition={springTransition}
                      />
                    )}
                    {isActive && reducedMotion && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-primary"
                      />
                    )}
                  </a>
                );
              })}
            </div>

            {/* Desktop actions: quiet controls, then the reference's Contact pill. */}
            <div className="hidden items-center gap-2 md:flex">
              <MotionModeToggle />
              <ReducedMotionToggle />
              <ModeToggle />
              <CVReadMenu className="h-9 px-4 text-sm" />
              <a href="#contact" className={contactPill}>
                Contact
              </a>
            </div>

            {/* Mobile menu icon */}
            <div className="flex items-center gap-1 md:hidden">
              <MotionModeToggle />
              <ReducedMotionToggle />
              <ModeToggle />
              <button
                className="rounded-full p-2 text-foreground transition-colors hover:bg-primary/15"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isOpen}
                aria-controls="mobile-nav-menu"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* 03: the sheet unrolls from the bar it hangs off */}
        <AnimatePresence>
          {isOpen && (
            <MobileMenuPanel
              items={links}
              activeId={activeId}
              onNavigate={() => {
                setIsOpen(false);
                announceArrival();
              }}
            >
              <div
                className="mt-3 grid grid-cols-2 gap-3 border-t border-border/50 pt-4"
                role="group"
                aria-label="CV and contact actions"
              >
                <CVReadMenu
                  className="h-11 w-full justify-center text-sm"
                  onAction={() => setIsOpen(false)}
                  align="start"
                />
                <a
                  href="#contact"
                  className="uv-press flex h-11 items-center justify-center rounded-lg bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-85"
                  onClick={() => {
                    setIsOpen(false);
                    announceArrival();
                  }}
                >
                  Contact
                </a>
              </div>
            </MobileMenuPanel>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navbar;
