import { describe, expect, it } from 'vitest';
import { introStyles, reveal, REVEAL_KINDS, VISIBLE, type RevealConditions } from '../../src/lib/reveal';

const ALL: RevealConditions[] = [];
for (const kind of REVEAL_KINDS)
  for (const alreadyShown of [true, false])
    for (const reducedMotion of [true, false]) ALL.push({ kind, alreadyShown, reducedMotion });

describe('the reveal rule', () => {
  it('always leaves the element alone with reduced motion, whatever its kind', () => {
    for (const conditions of ALL.filter((c) => c.reducedMotion)) {
      expect(reveal(conditions)).toEqual({ action: 'leave', end: VISIBLE });
    }
  });

  it('reveals a heading not yet on screen when it enters view, sliding up from below', () => {
    const r = reveal({ kind: 'heading', alreadyShown: false, reducedMotion: false });
    expect(r.action).toBe('on-enter');
    if (r.action !== 'on-enter') return;
    expect(r.from.transform).toBe('translateY(110%)');
    expect(r.end).toEqual(VISIBLE);
  });

  it('reveals an item group not yet on screen when it enters view, its items fading up in turn', () => {
    const r = reveal({ kind: 'items', alreadyShown: false, reducedMotion: false });
    expect(r.action).toBe('on-enter');
    if (r.action !== 'on-enter') return;
    expect(r.from.opacity).toBe(0);
    expect(r.stagger).toBeGreaterThan(0);
    expect(r.end).toEqual(VISIBLE);
  });

  it('plays the intro for intro content that has not been shown yet', () => {
    const r = reveal({ kind: 'intro', alreadyShown: false, reducedMotion: false });
    expect(r.action).toBe('intro');
    if (r.action !== 'intro') return;
    expect(r.from.opacity).toBe(0);
    expect(r.end).toEqual(VISIBLE);
  });

  it('never gives an already-shown element a hidden start', () => {
    for (const conditions of ALL.filter((c) => c.alreadyShown)) {
      expect(reveal(conditions)).toEqual({ action: 'leave', end: VISIBLE });
    }
  });

  it('leaves an item that arrives after its group has revealed visible, with no movement', () => {
    // LatestPost's card is inserted after a fetch: once its group has been shown,
    // the card counts as already shown.
    expect(reveal({ kind: 'items', alreadyShown: true, reducedMotion: false })).toEqual({ action: 'leave', end: VISIBLE });
  });

  it('ends every case fully visible', () => {
    expect(ALL).toHaveLength(12);
    for (const conditions of ALL) expect(reveal(conditions).end).toEqual({ opacity: 1, transform: 'none' });
  });

  it('maps every combination of inputs to exactly one action', () => {
    const expected = (c: RevealConditions) =>
      c.reducedMotion || c.alreadyShown ? 'leave' : c.kind === 'intro' ? 'intro' : 'on-enter';
    for (const conditions of ALL) expect(reveal(conditions).action).toBe(expected(conditions));
  });
});

describe('the intro styles', () => {
  it('start each intro step one step after the last', () => {
    const css = introStyles();
    expect(css).toContain('[data-reveal-step="0"]{animation-delay:0.1s}');
    expect(css).toContain('[data-reveal-step="3"]{animation-delay:0.4s}');
  });

  it('hold nothing back under reduced motion', () => {
    expect(introStyles()).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\[data-reveal="intro"\]\{animation:none\}\}/);
  });

  it('keep the hidden start only before the animation, so the element ends as authored', () => {
    expect(introStyles()).toContain(' backwards');
    expect(introStyles()).not.toMatch(/ (forwards|both)/);
  });
});
