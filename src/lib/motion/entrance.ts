import type { Curve } from './cubic-bezier';
import { DURATION, EASE } from './tokens';

/**
 * What an element is in a group entrance (Emil Kowalski's `choreograph`): the lead is the
 * one thing to notice, support follows it, decoration only fades.
 */
export type Role = 'lead' | 'support' | 'decoration';

export interface Entrance {
  /** Where the element starts; it ends at opacity 1, y 0, scale 1. `y` is in px. */
  from: { opacity: number; y: number; scale: number };
  /** Seconds. */
  duration: number;
  ease: Curve;
}

const STILL = { opacity: 0, y: 0, scale: 1 };

const MOVING: Record<Role, Entrance> = {
  lead: { from: { opacity: 0, y: 24, scale: 0.97 }, duration: DURATION.enterLead, ease: EASE.out },
  support: { from: { opacity: 0, y: 12, scale: 0.98 }, duration: DURATION.enter, ease: EASE.out },
  decoration: { from: STILL, duration: DURATION.enter, ease: EASE.out },
};

/**
 * How an element of the given role enters: from a slight scale and offset plus opacity,
 * never from scale 0. With reduced motion it only fades, quickly.
 */
export function entrance(role: Role, { reducedMotion }: { reducedMotion: boolean }): Entrance {
  if (reducedMotion) return { from: { ...STILL }, duration: DURATION.fade, ease: EASE.out };
  const { from, duration, ease } = MOVING[role];
  return { from: { ...from }, duration, ease };
}
