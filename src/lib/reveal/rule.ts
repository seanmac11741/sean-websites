/**
 * The reveal rule: how an element marked for a **Reveal** should come into
 * view, given what the page knows when the Reveal driver starts.
 *
 * Pure. The driver (`src/components/reveal/driver.ts`) feeds it from the
 * element's position and the `prefers-reduced-motion` query; the Layout builds
 * the intro's CSS from it (`revealStyles`).
 *
 * Invariants:
 * - With reduced motion, every element is left alone: fully visible, no movement.
 * - An element that is already shown never gets a hidden start.
 * - Every result ends at `VISIBLE`.
 * - A held element is never left hidden: `hasEntered` is always met by the
 *   time the page is scrolled to the bottom.
 */

export const REVEAL_KINDS = ['heading', 'items', 'intro'] as const;
/**
 * `heading`: slides up from below its clipping parent. `items`: its children
 * fade and rise in, one after another. `intro`: part of the page intro, played
 * once on load.
 */
export type RevealKind = (typeof REVEAL_KINDS)[number];

export interface RevealConditions {
  kind: RevealKind;
  /** The element is already on screen (painted) when the reveal would start. */
  alreadyShown: boolean;
  /** The viewer prefers reduced motion. */
  reducedMotion: boolean;
}

/** What an element looks like at one end of a reveal. */
export interface Pose {
  opacity: number;
  transform: string;
}

/** The pose every reveal ends at: the element as authored. */
export const VISIBLE: Pose = { opacity: 1, transform: 'none' };

/** Easing curves, as CSS timing functions. */
export const EASE = {
  /** Strong ease-out for headings (GSAP's `power3.out`). */
  heading: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
  /** Gentler ease-out for everything else (GSAP's `power2.out`). */
  soft: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
} as const;

/** The site's reveal timing, in seconds. Retune the whole site's feel here. */
export const REVEAL_TIMING = {
  /** Delay before the page intro's first step. */
  introStart: 0.1,
  /** Gap between intro steps. */
  introStep: 0.1,
  introDuration: 0.6,
  headingDuration: 0.8,
  itemsDuration: 0.6,
  /** Gap between items in an item group. */
  itemsStagger: 0.15,
  /** A heading or item group reveals once its top is this far up the viewport (0–1). */
  enterAt: 0.2,
} as const;

export type Reveal =
  /** Leave it as authored. */
  | { action: 'leave'; end: Pose }
  /**
   * Hold at `from` until it enters view, then move to `end` (children `stagger` s apart).
   * `animate`: the element itself or each of its children. `watch`: which element must
   * enter view (a heading held below its clipping parent never intersects, so its parent).
   * `holdArrivals`: children added while it waits are held with it.
   */
  | {
      action: 'on-enter';
      from: Pose;
      end: Pose;
      duration: number;
      ease: string;
      stagger: number;
      animate: 'self' | 'children';
      watch: 'self' | 'parent';
      holdArrivals: boolean;
    }
  /** Play the page intro from `from` to `end` on load. */
  | { action: 'intro'; from: Pose; end: Pose; duration: number; ease: string };

const LEAVE: Reveal = { action: 'leave', end: VISIBLE };

export function reveal({ kind, alreadyShown, reducedMotion }: RevealConditions): Reveal {
  if (reducedMotion || alreadyShown) return LEAVE;
  switch (kind) {
    case 'heading':
      return {
        action: 'on-enter',
        from: { opacity: 1, transform: 'translateY(110%)' },
        end: VISIBLE,
        duration: REVEAL_TIMING.headingDuration,
        ease: EASE.heading,
        stagger: 0,
        animate: 'self',
        watch: 'parent',
        holdArrivals: false,
      };
    case 'items':
      return {
        action: 'on-enter',
        from: { opacity: 0, transform: 'translateY(24px)' },
        end: VISIBLE,
        duration: REVEAL_TIMING.itemsDuration,
        ease: EASE.soft,
        stagger: REVEAL_TIMING.itemsStagger,
        animate: 'children',
        watch: 'self',
        holdArrivals: true,
      };
    case 'intro':
      return {
        action: 'intro',
        from: { opacity: 0, transform: 'translateY(16px)' },
        end: VISIBLE,
        duration: REVEAL_TIMING.introDuration,
        ease: EASE.soft,
      };
  }
}

export interface EntryConditions {
  /** Top of the watched element, in px from the top of the viewport. */
  top: number;
  viewportHeight: number;
  /** The page is scrolled as far down as it goes. */
  atPageBottom: boolean;
}

/**
 * Whether a held element has entered view: its top has passed the `enterAt`
 * line, or the page can scroll no further (so an element near the bottom whose
 * top can never reach the line is not left hidden).
 */
export function hasEntered({ top, viewportHeight, atPageBottom }: EntryConditions): boolean {
  return atPageBottom || top < viewportHeight * (1 - REVEAL_TIMING.enterAt);
}
