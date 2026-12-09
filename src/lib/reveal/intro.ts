/**
 * The Reveal module's head CSS, built at build time and inlined in the Layout's
 * `<head>`: the site's easing curves as custom properties (`--ease-heading`,
 * `--ease-soft`, from `EASE`) and the page intro.
 *
 * The intro is CSS, so it starts before first paint and no script ever hides
 * content that is already on screen; it fills `backwards` only, so once it has
 * played the element is exactly as authored (its own hover transforms keep
 * working). With reduced motion it does not run.
 */
import { EASE, reveal, REVEAL_TIMING, type Pose } from './rule';

/** How many intro steps (`data-reveal-step` 0 … n-1) the site uses: the Hero's 0–4. */
const INTRO_STEPS = 5;

const intro = reveal({ kind: 'intro', alreadyShown: false, reducedMotion: false });
if (intro.action !== 'intro') throw new Error('the reveal rule must play the intro');

/** The page intro: each step's delay (s), and the animation every step plays. */
export const INTRO = {
  from: intro.from,
  end: intro.end,
  duration: intro.duration,
  ease: intro.ease,
  delays: Array.from({ length: INTRO_STEPS }, (_, step) => REVEAL_TIMING.introStart + step * REVEAL_TIMING.introStep),
} as const;

const seconds = (s: number) => `${Math.round(s * 1000) / 1000}s`;
const pose = ({ opacity, transform }: Pose) => `opacity:${opacity};transform:${transform}`;

export function revealStyles(): string {
  return [
    `:root{--ease-heading:${EASE.heading};--ease-soft:${EASE.soft}}`,
    `@keyframes reveal-intro{from{${pose(INTRO.from)}}to{${pose(INTRO.end)}}}`,
    `[data-reveal="intro"]{animation:reveal-intro ${seconds(INTRO.duration)} ${INTRO.ease} ${seconds(INTRO.delays[0])} backwards}`,
    ...INTRO.delays.map(
      (delay, step) => `[data-reveal="intro"][data-reveal-step="${step}"]{animation-delay:${seconds(delay)}}`,
    ),
    `@media (prefers-reduced-motion: reduce){[data-reveal="intro"]{animation:none}}`,
  ].join('\n');
}
