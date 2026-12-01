/** The gap after the first item, in seconds; each later gap is `DECAY` times the one before. */
const FIRST_GAP = 0.12;
const DECAY = 0.78;
/** Only the first few items stagger; the rest arrive with the last of them. */
const STAGGERED = 6;

/**
 * Start delays (seconds) for a group entering together, in reading order: a wave whose
 * gaps shrink (never a uniform metronome), with long lists capped so nothing waits for
 * the whole list. With reduced motion everything appears together.
 */
export function staggerDelays(count: number, { reducedMotion }: { reducedMotion: boolean }): number[] {
  const delays: number[] = [];
  let delay = 0;
  let gap = FIRST_GAP;
  for (let i = 0; i < count; i++) {
    if (reducedMotion) {
      delays.push(0);
      continue;
    }
    delays.push(delay);
    if (i < STAGGERED - 1) {
      delay += gap;
      gap *= DECAY;
    }
  }
  return delays;
}
