import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 04 — back to top arrives instead of appearing.
 *
 * The control is mounted on a scroll threshold, so it used to pop into place.
 * It now stays mounted and arrives with a short rise, and leaves with a fade
 * and no travel. The jump itself is untouched: this only gates the button.
 *
 * Hidden means hidden: no tab stop, no pointer target, `aria-hidden` so a
 * screen reader never lands on a control the page is not showing.
 */
export function BackToTop({ threshold = 700 }: { threshold?: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(window.scrollY > threshold);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return (
    <button
      type="button"
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      }}
      className={cn(
        "fixed bottom-6 right-6 z-[90] rounded-full border border-border/60 bg-background p-3 text-foreground shadow-xl",
        "transition-[opacity,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        "hover:border-primary/50 hover:text-primary",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0",
      )}
      style={{
        transitionDuration: visible
          ? "var(--motion-move), var(--motion-move)"
          : "var(--motion-exit), var(--motion-exit)",
        transitionTimingFunction: visible
          ? "var(--motion-ease-out), var(--motion-ease-out)"
          : "var(--motion-ease-in), var(--motion-ease-in)",
      }}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  );
}
