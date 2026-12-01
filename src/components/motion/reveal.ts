/**
 * The homepage's GSAP wiring for the Motion module (src/lib/motion), which decides every
 * entrance: where it starts, how long it takes, its curve and its stagger. This file only
 * hands those to GSAP and ScrollTrigger.
 *
 * Entrances are built inside `gsap.matchMedia()`, so turning reduced motion on or off
 * mid-session rebuilds the ones that haven't played yet with the other answer (GSAP reverts
 * the old build first, which leaves anything mid-entrance in its finished, visible state).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  cubicBezier,
  EASE,
  groupEntrance,
  heroEntrance,
  maskEntrance,
  wipeEntrance,
  type GroupEntrance,
  type MaskEntrance,
  type Role,
} from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger);

export { gsap };

const REDUCE = '(prefers-reduced-motion: reduce)';

export const reducedMotion = (): boolean => window.matchMedia(REDUCE).matches;

export const easeOut = cubicBezier(EASE.out);

type Targets = string | Element | (string | Element)[] | null;

const motionPreference = gsap.matchMedia();
/** Elements whose entrance has started: a preference change never replays them. */
const played = new WeakSet<Element>();

/** Runs `build` now, and again (after reverting its last run) whenever reduced motion is switched. */
function withMotionPreference(build: (reduce: boolean) => void): void {
  motionPreference.add({ reduce: REDUCE, motion: '(prefers-reduced-motion: no-preference)' }, (context) => {
    build(Boolean(context.conditions?.reduce));
  });
}

function unplayed(targets: Targets): Element[] {
  if (!targets) return [];
  return gsap.utils.toArray<Element>(targets).filter((el) => !played.has(el));
}

const markPlayed = (els: Element[]) => () => els.forEach((el) => played.add(el));

function groupVars({ from, duration, ease, delays }: GroupEntrance): gsap.TweenVars {
  return { ...from, duration, ease: cubicBezier(ease), delay: (i: number) => delays[i] ?? 0 };
}

function maskVars(els: Element[], { from, origin, duration, ease }: MaskEntrance): gsap.TweenVars {
  gsap.set(els, { transformOrigin: origin });
  return { ...from, duration, ease: cubicBezier(ease) };
}

/** Plays an entrance for `targets` once `trigger` scrolls into view. */
export function revealOnScroll(
  targets: Targets,
  { trigger, role = 'support', start = 'top 78%' }: { trigger: string | Element; role?: Role; start?: string },
): void {
  withMotionPreference((reduce) => {
    const els = unplayed(targets);
    if (els.length === 0) return;
    gsap.from(els, {
      ...groupVars(groupEntrance(role, els.length, { reducedMotion: reduce })),
      scrollTrigger: { trigger, start, once: true, onEnter: markPlayed(els) },
    });
  });
}

/** A section heading rising out of its `overflow-hidden` wrapper once `trigger` scrolls into view. */
export function revealHeading(heading: string, trigger: string, start = 'top 78%'): void {
  withMotionPreference((reduce) => {
    const els = unplayed(heading);
    if (els.length === 0) return;
    gsap.from(els, {
      ...maskVars(els, maskEntrance('heading', { reducedMotion: reduce })),
      scrollTrigger: { trigger, start, once: true, onEnter: markPlayed(els) },
    });
  });
}

/** The hero's entrance on load: the masked name, the photo with it, then the supporting wave. */
export function revealHero({ name, photo, support }: { name: string; photo: string; support: string[] }): void {
  withMotionPreference((reduce) => {
    const nameEls = unplayed(name);
    const photoEls = unplayed(photo);
    const supportEls = support.flatMap((s) => unplayed(s));
    const all = [...nameEls, ...photoEls, ...supportEls];
    if (all.length === 0) return;
    markPlayed(all)();
    const hero = heroEntrance(supportEls.length, { reducedMotion: reduce });
    const tl = gsap.timeline({ delay: hero.delay });
    if (nameEls.length) tl.from(nameEls, maskVars(nameEls, hero.name), 0);
    if (photoEls.length) tl.from(photoEls, groupVars(hero.photo), 0);
    if (supportEls.length) tl.from(supportEls, groupVars(hero.support), 0);
  });
}

/** An image wiping open left to right once `trigger` scrolls into view. */
export function revealWipe(image: string, { trigger, start = 'top 78%' }: { trigger: string; start?: string }): void {
  withMotionPreference((reduce) => {
    const els = unplayed(image);
    if (els.length === 0) return;
    const { from, duration, ease } = wipeEntrance({ reducedMotion: reduce });
    gsap.from(els, {
      ...from,
      duration,
      ease: cubicBezier(ease),
      clearProps: 'clipPath,scale',
      scrollTrigger: { trigger, start, once: true, onEnter: markPlayed(els) },
    });
  });
}
