import type { Curve } from './cubic-bezier';

/**
 * Named easing curves. The same numbers are the CSS tokens `--ease-out-strong` and
 * `--ease-in-out-strong` in `src/styles/global.css`; `tests/lib/motion-tokens.test.ts`
 * fails if the two drift apart.
 */
export const EASE = {
  /** Strong ease-out: anything entering, exiting or answering a press. */
  out: [0.23, 1, 0.32, 1],
  /** Strong ease-in-out: something already on screen moving to a new place. */
  inOut: [0.77, 0, 0.175, 1],
} as const satisfies Record<string, Curve>;

/**
 * Durations in seconds. `ui` is the CSS `--duration-ui` token (and Tailwind's default
 * transition duration), checked by `tests/lib/motion-tokens.test.ts`.
 */
export const DURATION = {
  /** Hover, colour, border and other UI state changes. */
  ui: 0.2,
  /** Reduced-motion fade. */
  fade: 0.2,
  /** A first-visit entrance for supporting content. */
  enter: 0.5,
  /** A first-visit entrance for the one thing to notice. */
  enterLead: 0.6,
  /** The hero name rising out of its mask, once per visit. */
  hero: 0.8,
} as const;
