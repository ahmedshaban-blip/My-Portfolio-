import { motion } from "framer-motion";
import { useAnimationContext } from "@/hooks/useAnimationContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useMotionTokens } from "@/hooks/useMotionTokens";
import { hasFinePointer } from "@/lib/pointer";
import { cn } from "@/lib/utils";

interface HoverCardProps {
  scale?: number;
  className?: string;
  children: React.ReactNode;
}

export function HoverCard({ scale = 1.02, className, children }: HoverCardProps) {
  const { reducedMotion } = useAnimationContext();
  const isMobile = useIsMobile();
  const t = useMotionTokens();
  const interactive = !reducedMotion && !isMobile && hasFinePointer() && scale !== 1;

  return (
    <motion.div
      whileHover={
        interactive
          ? { scale, y: -t.lift, transition: { type: "tween", ease: "easeOut", duration: t.hover } }
          : undefined
      }
      whileTap={
        interactive
          ? { scale: t.pressScale, transition: { type: "tween", ease: "easeOut", duration: t.press } }
          : undefined
      }
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
