import { Clapperboard, ExternalLink, Github, Play } from "lucide-react";
import type { DemoKind } from "@/data/projects";

export const DEMO_META: Record<DemoKind, { label: string; Icon: typeof ExternalLink }> = {
  play: { label: "Google Play", Icon: Play },
  live: { label: "Live Demo", Icon: ExternalLink },
  video: { label: "Video Demo", Icon: Clapperboard },
  source: { label: "Source Code", Icon: Github },
};

/**
 * The card's primary action is a verb, the case sheet's is a destination, so
 * they carry different words on purpose: a card button says what pressing it
 * does ("Open in Play Store"), while the sheet's button names where it goes
 * ("Google Play"). Same icon either way.
 */
export const CARD_ACTION: Record<DemoKind, { label: string; Icon: typeof ExternalLink }> = {
  play: { label: "Open in Play Store", Icon: Play },
  live: { label: "Open Website", Icon: ExternalLink },
  video: { label: "Watch Video", Icon: Clapperboard },
  source: { label: "View Source", Icon: Github },
};

export function demoHost(demo: string): string {
  try {
    return new URL(demo).hostname.replace(/^www\./, "");
  } catch {
    return demo;
  }
}

/**
 * Shared-element id for a project's media plate. The same plate is mounted in
 * the index card and in the case sheet, so opening a case reads as the plate
 * leaving the index rather than as a new surface appearing.
 */
export const plateId = (slug: string) => `plate-${slug}`;

/**
 * What the card is allowed to tell the browser about the media box, so it picks
 * the right candidate from `srcset` instead of assuming the old layout.
 *
 * `ProjectImage` gets no `srcset` today (one file per screenshot), so this only
 * sets the width the browser reserves. It was `(max-width:768px) 100vw, 33vw` —
 * left over from the three-column grid, where the card was really ~176px wide.
 * Keep it in step with the tile in `ProjectCard`.
 */
export const MEDIA_SIZES =
  "(max-width: 640px) calc(100vw - 2rem), (min-width: 1024px) 176px, 45vw";

