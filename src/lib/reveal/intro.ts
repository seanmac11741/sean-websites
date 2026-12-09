/**
 * The page intro as CSS, built from the reveal rule at build time and inlined
 * in the Layout's `<head>`. Being CSS, it starts before first paint, so no
 * script ever hides content that is already on screen; it fills `backwards`
 * only, so once it has played the element is exactly as authored (its own
 * hover transforms keep working). With reduced motion it does not run.
 */
import { reveal, REVEAL_TIMING, type Pose } from './rule';

/** Intro steps `0 … INTRO_STEPS - 1` (`data-reveal-step`) each get a delay. */
export const INTRO_STEPS = 10;

const seconds = (s: number) => `${Math.round(s * 1000) / 1000}s`;
const pose = ({ opacity, transform }: Pose) => `opacity:${opacity};transform:${transform}`;

export function introStyles(): string {
  const intro = reveal({ kind: 'intro', alreadyShown: false, reducedMotion: false });
  const reduced = reveal({ kind: 'intro', alreadyShown: false, reducedMotion: true });
  if (intro.action !== 'intro') return '';

  const steps = Array.from(
    { length: INTRO_STEPS },
    (_, step) =>
      `[data-reveal="intro"][data-reveal-step="${step}"]{animation-delay:${seconds(REVEAL_TIMING.introStart + step * REVEAL_TIMING.introStep)}}`,
  );

  return [
    `@keyframes reveal-intro{from{${pose(intro.from)}}to{${pose(intro.end)}}}`,
    `[data-reveal="intro"]{animation:reveal-intro ${seconds(intro.duration)} ${intro.ease} ${seconds(REVEAL_TIMING.introStart)} backwards}`,
    ...steps,
    reduced.action === 'leave' ? `@media (prefers-reduced-motion: reduce){[data-reveal="intro"]{animation:none}}` : '',
  ].join('\n');
}
