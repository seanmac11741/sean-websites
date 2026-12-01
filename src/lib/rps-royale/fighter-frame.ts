/**
 * Which frame of the sheet a Fighter shows — where the Arena's state meets the
 * Sheet module's grid. The Arena knows nothing of sprites and the Sheet knows
 * nothing of Fighters; this is the one place that joins them, so the RPS Royale
 * page and the homepage's RPS Royale preview draw a Fighter the same way.
 *
 * Pure: given a Fighter (and the Duel it is in, if any) it returns a source
 * rectangle. The caller owns the `drawImage`.
 */
import { duelBeat, type Duel, type Fighter } from './arena';
import { frameAt, frameCount, sourceRect, stateDuration, type SourceRect, type State } from './sprites';

/** How long one clash is on screen — the sheet's own impact animation. */
const CLASH_WINDOW = stateDuration('duel-impact');

/**
 * Which sheet state a Fighter's activity puts it in, and how far into it.
 *
 * Everything but a duel runs off the Fighter's own animation clock, which
 * ticks in real seconds whatever the Tempo. A duel runs off the Duel's clock,
 * which escalates — so the duel art keeps pace with a duel that is getting
 * shorter, while a victory dance stays a victory dance.
 */
function spriteFor(f: Fighter, duel?: Duel): { state: State; elapsed: number } {
  switch (f.activity) {
    case 'celebrating':
      return { state: 'victory', elapsed: f.stateElapsed };
    case 'transforming':
      return { state: 'transform', elapsed: f.stateElapsed };
    case 'spectating':
      return { state: 'spectate', elapsed: f.stateElapsed };
    case 'duelling': {
      // A duel rears back, clashes, rears back again. The Arena says which
      // beat is playing; the clash window is however long this sheet's
      // impact animation happens to run.
      const beat = duelBeat(duel?.elapsed ?? f.stateElapsed, CLASH_WINDOW);
      return {
        state: beat.phase === 'impact' ? 'duel-impact' : 'duel-windup',
        elapsed: beat.elapsed,
      };
    }
    default:
      return { state: 'hop', elapsed: 0 };
  }
}

/** The sheet rectangle to draw for this Fighter now, given the Duel it is in, if any. */
export function fighterFrame(f: Fighter, duel?: Duel): SourceRect {
  const { state, elapsed } = spriteFor(f, duel);
  // Hopping is a property of travel, so its frame comes off the hop phase the
  // Arena exposes rather than off a clock of the caller's own.
  return state === 'hop'
    ? sourceRect(f.type, 'hop', Math.floor(f.hopPhase * frameCount('hop')))
    : frameAt(f.type, state, elapsed);
}
