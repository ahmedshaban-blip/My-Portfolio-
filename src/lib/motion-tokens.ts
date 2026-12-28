/**
 * The motion token reader.
 *
 * The numbers live in `src/index.css` as `--motion-*` custom properties with one
 * block per mode (calm / medium / bold), so CSS and JS read the same values and
 * a component never carries a duration of its own. Everything here is in the
 * units Framer Motion wants: seconds for time, px for distance.
 */
export type MotionMode = "calm" | "medium" | "bold";

export const MOTION_MODES: readonly MotionMode[] = ["calm", "medium", "bold"];

export interface MotionTokens {
  /** Entrances and exits of whole surfaces. */
  enter: number;
  exit: number;
  /** A move or a reorder inside a surface. */
  move: number;
  /** Travel of a section or card arrival. */
  distance: number;
  scaleFrom: number;
  stagger: number;
  maxStaggered: number;
  /** Scroll reveals run shorter than entrances in every mode. */
  reveal: number;
  revealDistance: number;
  /** Sheet, drawer, dialog. */
  sheetIn: number;
  sheetOut: number;
  /** The arrival rule on the bar. */
  arrival: number;
  /** Pointer feedback. */
  hover: number;
  press: number;
  release: number;
  pressScale: number;
  /** Success feedback. */
  pop: number;
  popScale: number;
  /** Micro travel: menu icon nudge, chip lift. */
  nudge: number;
  lift: number;
  /** Degrees the fan turns across the whole page. */
  fan: number;
  /** The cap on a whole enter sequence, for tests and reports. */
  enterCap: number;
}

const TOKEN_NAMES: Record<keyof MotionTokens, string> = {
  enter: "--motion-enter",
  exit: "--motion-exit",
  move: "--motion-move",
  distance: "--motion-distance",
  scaleFrom: "--motion-scale-from",
  stagger: "--motion-stagger",
  maxStaggered: "--motion-max-staggered",
  reveal: "--motion-reveal",
  revealDistance: "--motion-reveal-distance",
  sheetIn: "--motion-sheet-in",
  sheetOut: "--motion-sheet-out",
  arrival: "--motion-arrival",
  hover: "--motion-hover",
  press: "--motion-press",
  release: "--motion-release",
  pressScale: "--motion-press-scale",
  pop: "--motion-pop",
  popScale: "--motion-pop-scale",
  nudge: "--motion-nudge",
  lift: "--motion-lift",
  fan: "--motion-fan",
  enterCap: "--motion-enter-cap",
};

/** "600ms" → 0.6, "0.6s" → 0.6, "16px" → 16, "0.92" → 0.92. */
function parseValue(raw: string, unit: "time" | "length" | "number"): number {
  const value = raw.trim();
  if (!value) return 0;
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return 0;
  if (unit === "time") return value.endsWith("ms") ? amount / 1000 : amount;
  return amount;
}

const UNITS: Record<keyof MotionTokens, "time" | "length" | "number"> = {
  enter: "time",
  exit: "time",
  move: "time",
  distance: "length",
  scaleFrom: "number",
  stagger: "time",
  maxStaggered: "number",
  reveal: "time",
  revealDistance: "length",
  sheetIn: "time",
  sheetOut: "time",
  arrival: "time",
  hover: "time",
  press: "time",
  release: "time",
  pressScale: "number",
  pop: "time",
  popScale: "number",
  nudge: "length",
  lift: "length",
  fan: "number",
  enterCap: "time",
};

/**
 * Read the resolved tokens off an element (the document root by default).
 * Called on mode and reduced-motion changes only, never per frame.
 */
export function readMotionTokens(host?: HTMLElement | null): MotionTokens {
  const target = host ?? (typeof document === "undefined" ? null : document.documentElement);
  const tokens = {} as MotionTokens;
  if (!target || typeof window === "undefined") {
    // No DOM (or CSS not parsed yet): motion is instant rather than invented.
    (Object.keys(TOKEN_NAMES) as (keyof MotionTokens)[]).forEach((key) => {
      tokens[key] = 0;
    });
    return tokens;
  }
  const computed = window.getComputedStyle(target);
  (Object.keys(TOKEN_NAMES) as (keyof MotionTokens)[]).forEach((key) => {
    tokens[key] = parseValue(computed.getPropertyValue(TOKEN_NAMES[key]), UNITS[key]);
  });
  return tokens;
}

/** Keep the state change, drop the travel, the scale, the stagger and the loop. */
export function reducedTokens(tokens: MotionTokens): MotionTokens {
  const instant = 0.001; // not 0: a zero duration skips transitionend / animationend
  return {
    ...tokens,
    enter: instant,
    exit: instant,
    move: instant,
    reveal: instant,
    sheetIn: instant,
    sheetOut: instant,
    arrival: instant,
    hover: instant,
    press: instant,
    release: instant,
    pop: instant,
    enterCap: instant,
    distance: 0,
    revealDistance: 0,
    stagger: 0,
    nudge: 0,
    lift: 0,
    fan: 0,
    scaleFrom: 1,
    pressScale: 1,
    popScale: 1,
  };
}
