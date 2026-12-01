import { describe, expect, it } from 'vitest';
import type { Duel, Fighter } from '../../src/lib/rps-royale/arena';
import { fighterFrame } from '../../src/lib/rps-royale/fighter-frame';

/** A roaming rock at the origin; override what a case cares about. */
function fighter(overrides: Partial<Fighter> = {}): Fighter {
  return {
    id: 0,
    type: 'rock',
    x: 0,
    y: 0,
    heading: 0,
    facing: 1,
    hopPhase: 0,
    activity: 'roaming',
    cooldown: 0,
    stateElapsed: 0,
    becoming: null,
    watching: null,
    ...overrides,
  };
}

function duel(elapsed: number): Duel {
  return {
    id: 0,
    x: 0,
    y: 0,
    winner: 0,
    loser: 1,
    winnerType: 'rock',
    loserType: 'scissors',
    upset: false,
    bonks: 0,
    elapsed,
  };
}

// Sheet rows, per the art contract: each Type is a block of seven rows —
// idle, hop, duel-windup, duel-impact, spectate, transform, victory — in the
// order rock (0-6), paper (7-13), scissors (14-20). Cells are 128 px.

describe('the frame a Fighter shows', () => {
  it('a roaming Fighter hops, its frame taken from how far through the hop it is', () => {
    // Half way through a six-frame hop is frame 3, on rock's hop row (1).
    expect(fighterFrame(fighter({ hopPhase: 0.5 }))).toEqual({ sx: 384, sy: 128, sw: 128, sh: 128 });
  });

  it('a transforming Fighter plays its morph off its own clock', () => {
    // A quarter second into a 12 fps morph is frame 3, on paper's transform row (12).
    const f = fighter({ type: 'paper', activity: 'transforming', stateElapsed: 0.25 });
    expect(fighterFrame(f)).toEqual({ sx: 384, sy: 1536, sw: 128, sh: 128 });
  });

  it('a celebrating Fighter dances and a spectating one watches', () => {
    // Victory: scissors row 20, frame 0. Spectate: rock row 4, 6 fps, 0.5 s in is frame 3.
    expect(fighterFrame(fighter({ type: 'scissors', activity: 'celebrating' }))).toEqual({ sx: 0, sy: 2560, sw: 128, sh: 128 });
    expect(fighterFrame(fighter({ activity: 'spectating', stateElapsed: 0.5 }))).toEqual({ sx: 384, sy: 512, sw: 128, sh: 128 });
  });

  it('a duelling Fighter rears back at the start of its Duel', () => {
    const f = fighter({ activity: 'duelling', stateElapsed: 5 });
    // The Duel's clock, not the Fighter's: just begun, so windup (row 2) frame 0.
    expect(fighterFrame(f, duel(0))).toEqual({ sx: 0, sy: 256, sw: 128, sh: 128 });
  });

  it('a duelling Fighter clashes when the first Bonk lands', () => {
    const f = fighter({ activity: 'duelling' });
    // The first Bonk lands 1.2 s in, mid-way through the impact animation (row 3).
    expect(fighterFrame(f, duel(1.2)).sy).toBe(384);
  });
});
