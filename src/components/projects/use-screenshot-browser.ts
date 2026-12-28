import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Project } from "@/data/projects";

/**
 * The screenshots a case sheet browses, and the direction each step came
 * from, so an arrow press reads as a direction instead of a swap. Shared by
 * the inline viewer and the fullscreen stage.
 */
export function useScreenshotBrowser(
  project: Project,
  index: number,
  onIndex: (index: number) => void,
) {
  const images = useMemo(
    () => (project.screenshots.length > 0 ? project.screenshots : [project.coverImage]),
    [project.screenshots, project.coverImage],
  );
  const safeIndex = ((index % images.length) + images.length) % images.length;
  const src = images[safeIndex];
  const step = useCallback(
    (dir: 1 | -1) => onIndex((safeIndex + dir + images.length) % images.length),
    [images.length, onIndex, safeIndex],
  );

  // The screenshot enters from the side it was asked for, so the arrows read as
  // a direction instead of an unrelated swap. Wrapping is resolved the short
  // way round. Derived during render, applied in a layout effect: mutating a ref
  // mid-render replays wrongly under StrictMode's double render.
  const lastSafeIndex = useRef(safeIndex);
  const direction = useRef(1);
  useLayoutEffect(() => {
    if (safeIndex === lastSafeIndex.current) return;
    const forward = (safeIndex - lastSafeIndex.current + images.length) % images.length;
    direction.current = forward === 0 || forward > images.length / 2 ? -1 : 1;
    lastSafeIndex.current = safeIndex;
  }, [safeIndex, images.length]);

  // Preload neighbours so arrow / thumbnail switching feels instant (no API — local files, just decode cost).
  useEffect(() => {
    if (images.length <= 1) return;
    const preload = (i: number) => {
      const img = new Image();
      img.decoding = "async";
      img.src = images[((i % images.length) + images.length) % images.length];
    };
    preload(safeIndex + 1);
    preload(safeIndex - 1);
  }, [safeIndex, images]);


  return { images, safeIndex, src: images[safeIndex], step, direction };
}
