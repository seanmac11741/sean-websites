/**
 * The homepage's GSAP wiring for the Motion module (src/lib/motion): every entrance takes
 * its offset, scale, duration, curve and stagger from there, so the CSS transitions and the
 * GSAP tweens share one set of curves. Reduced motion is read once, at load.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cubicBezier, DURATION, EASE, entrance, staggerDelays, type Role } from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger);

export { gsap };

export const reducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const easeOut = cubicBezier(EASE.out);
export const easeInOut = cubicBezier(EASE.inOut);

type Targets = string | Element | Element[] | null;

function elements(targets: Targets): Element[] {
  if (!targets) return [];
  return gsap.utils.toArray<Element>(targets);
}

/**
 * Tween vars for a group entering together in reading order: each element comes from
 * its role's slight offset and scale plus opacity, on a shrinking stagger.
 */
export function entranceVars(role: Role, count: number, offset = 0): gsap.TweenVars {
  const reduce = reducedMotion();
  const { from, duration, ease } = entrance(role, { reducedMotion: reduce });
  const delays = staggerDelays(count, { reducedMotion: reduce });
  return {
    ...from,
    duration,
    ease: cubicBezier(ease),
    delay: (i: number) => offset + (delays[i] ?? 0),
  };
}

/** Plays an entrance for `targets` once `trigger` scrolls into view. */
export function revealOnScroll(
  targets: Targets,
  { trigger, role = 'support', start = 'top 78%' }: { trigger: string | Element; role?: Role; start?: string },
): void {
  const els = elements(targets);
  if (els.length === 0) return;
  gsap.from(els, {
    ...entranceVars(role, els.length),
    scrollTrigger: { trigger, start, once: true },
  });
}

/**
 * A section heading rising out of its `overflow-hidden` wrapper (a mask, so it never
 * scales or fades from nothing). With reduced motion it only fades.
 */
export function revealHeading(heading: string, trigger: string, start = 'top 78%'): void {
  if (!document.querySelector(heading)) return;
  const reduce = reducedMotion();
  gsap.from(heading, {
    ...(reduce ? { opacity: 0, duration: DURATION.fade } : { yPercent: 110, duration: DURATION.enterLead }),
    ease: easeOut,
    scrollTrigger: { trigger, start, once: true },
  });
}
