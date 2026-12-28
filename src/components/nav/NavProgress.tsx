/**
 * 07 — a reading hairline on the bar.
 *
 * A portfolio is read top to bottom; the bar already sticks, so one hairline
 * turns it into a scale without adding a second progress element. The line is
 * driven by the page's own scroll progress through a scroll timeline, so it
 * costs no listener and no per-frame JavaScript. Where scroll timelines are
 * missing the line is simply not drawn — nothing else changes.
 */
export function NavProgress() {
  return <span aria-hidden="true" className="uv-read-line" />;
}
