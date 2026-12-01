import type { Curve } from './cubic-bezier';
import { entrance, type Role } from './entrance';
import { staggerDelays } from './stagger';
import { DURATION, EASE } from './tokens';

/** A group entering together: where each element starts, how long it takes and when each one starts. */
export interface GroupEntrance {
  /** Where each element starts; it ends at opacity 1, y 0 (px), scale 1. */
  from: { opacity: number; y: number; scale: number };
  /** Seconds. */
  duration: number;
  ease: Curve;
  /** Start delay (seconds) for each element, in reading order. */
  delays: number[];
}

/**
 * How `count` elements of one role enter together: each from its role's slight offset and
 * scale plus opacity, on a shrinking stagger that starts `offset` seconds in. With reduced
 * motion they all fade at once, with no offset.
 */
export function groupEntrance(
  role: Role,
  count: number,
  { reducedMotion, offset = 0 }: { reducedMotion: boolean; offset?: number },
): GroupEntrance {
  const { from, duration, ease } = entrance(role, { reducedMotion });
  const start = reducedMotion ? 0 : offset;
  const delays = staggerDelays(count, { reducedMotion }).map((delay) => start + delay);
  return { from, duration, ease, delays };
}

/** Text rising out of an `overflow-hidden` wrapper: a section heading, or the hero name once per visit. */
export type Mask = 'heading' | 'hero';

export interface MaskEntrance {
  /** Where the text starts: `yPercent` of its own height below the mask. It ends at 0, opacity 1, scale 1. */
  from: { yPercent: number; opacity: number; scale: number };
  /** The point the slight scale grows from (the text's baseline start), as a CSS transform-origin. */
  origin: string;
  /** Seconds. */
  duration: number;
  ease: Curve;
}

/**
 * How masked text enters: from fully below its mask, invisible and slightly small, so it
 * rises, brightens and settles together (never from scale 0). With reduced motion it only
 * fades, quickly.
 */
export function maskEntrance(kind: Mask, { reducedMotion }: { reducedMotion: boolean }): MaskEntrance {
  const origin = '0% 100%';
  if (reducedMotion) return { from: { yPercent: 0, opacity: 0, scale: 1 }, origin, duration: DURATION.fade, ease: EASE.out };
  return {
    from: { yPercent: 110, opacity: 0, scale: 0.98 },
    origin,
    duration: kind === 'hero' ? DURATION.hero : DURATION.enterLead,
    ease: EASE.out,
  };
}

/** The hero's beats in seconds: `start` after load, then each part's offset into the timeline. */
const HERO = { start: 0.1, photo: 0.1, support: 0.35 } as const;

export interface HeroEntrance {
  /** Seconds after load before anything moves. */
  delay: number;
  /** The name, rising out of its mask at the start. */
  name: MaskEntrance;
  /** The portrait, arriving just behind the name. */
  photo: GroupEntrance;
  /** Tagline, buttons and socials: one short wave that starts while the name is still rising. */
  support: GroupEntrance;
}

/**
 * The hero's entrance (Emil Kowalski's `choreograph`): after a short beat the name rises
 * out of its mask as the lead, the photo arrives with it, and the `supporting` elements
 * follow as one wave that overlaps the name rather than queueing behind it. With reduced
 * motion the whole thing collapses to one quick fade with no delays.
 */
export function heroEntrance(supporting: number, { reducedMotion }: { reducedMotion: boolean }): HeroEntrance {
  return {
    delay: reducedMotion ? 0 : HERO.start,
    name: maskEntrance('hero', { reducedMotion }),
    photo: groupEntrance('lead', 1, { reducedMotion, offset: HERO.photo }),
    support: groupEntrance('support', supporting, { reducedMotion, offset: HERO.support }),
  };
}

export interface WipeEntrance {
  /** Where the image starts; it ends uncropped at scale 1 and opacity 1. */
  from: { clipPath: string; scale: number } | { opacity: number };
  /** Seconds. */
  duration: number;
  ease: Curve;
}

/**
 * An image wiping open left to right from a slight zoom, like a slide advancing: it moves
 * across the screen, so it runs on the strong ease-in-out, at the lead entrance's length.
 * With reduced motion it only fades, quickly.
 */
export function wipeEntrance({ reducedMotion }: { reducedMotion: boolean }): WipeEntrance {
  if (reducedMotion) return { from: { opacity: 0 }, duration: DURATION.fade, ease: EASE.out };
  return { from: { clipPath: 'inset(0% 100% 0% 0%)', scale: 1.04 }, duration: DURATION.enterLead, ease: EASE.inOut };
}
