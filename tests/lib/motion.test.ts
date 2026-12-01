import { describe, expect, it } from 'vitest';
import { cubicBezier, entrance, staggerDelays } from '../../src/lib/motion';

describe('cubicBezier', () => {
  it('starts at 0 and ends at 1', () => {
    const ease = cubicBezier([0.23, 1, 0.32, 1]);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
  });

  it('is the identity for the linear curve', () => {
    const linear = cubicBezier([0, 0, 1, 1]);
    for (const t of [0.1, 0.33, 0.5, 0.9]) expect(linear(t)).toBeCloseTo(t, 4);
  });

  it("matches the browser's `ease` keyword (0.25, 0.1, 0.25, 1) halfway through", () => {
    // CSS `ease` at 50% time is ~0.8024 in every engine.
    expect(cubicBezier([0.25, 0.1, 0.25, 1])(0.5)).toBeCloseTo(0.8024, 3);
  });

  it('clamps outside 0..1 so a tween never overshoots its ends', () => {
    const ease = cubicBezier([0.23, 1, 0.32, 1]);
    expect(ease(-0.2)).toBe(0);
    expect(ease(1.3)).toBe(1);
  });
});

describe('entrance', () => {
  const roles = ['lead', 'support', 'decoration'] as const;

  it('starts every role invisible and never from nothing (scale 0.9 or more)', () => {
    for (const role of roles) {
      const { from } = entrance(role, { reducedMotion: false });
      expect(from.opacity).toBe(0);
      expect(from.scale).toBeGreaterThanOrEqual(0.9);
      expect(from.scale).toBeLessThanOrEqual(1);
    }
  });

  it('moves the lead furthest, support less, and only fades decoration', () => {
    const lead = entrance('lead', { reducedMotion: false });
    const support = entrance('support', { reducedMotion: false });
    const decoration = entrance('decoration', { reducedMotion: false });
    expect(lead.from.y).toBeGreaterThan(support.from.y);
    expect(support.from.y).toBeGreaterThan(0);
    expect(decoration.from).toEqual({ opacity: 0, y: 0, scale: 1 });
  });

  it('enters on a strong ease-out: most of the way there in the first quarter', () => {
    for (const role of roles) {
      const ease = cubicBezier(entrance(role, { reducedMotion: false }).ease);
      expect(ease(0.25)).toBeGreaterThan(0.7);
    }
  });

  it('keeps first-visit entrances between 0.3 s and 0.7 s', () => {
    for (const role of roles) {
      const { duration } = entrance(role, { reducedMotion: false });
      expect(duration).toBeGreaterThanOrEqual(0.3);
      expect(duration).toBeLessThanOrEqual(0.7);
    }
  });

  it('with reduced motion, only fades: no movement, no scale, a quick fade', () => {
    for (const role of roles) {
      const { from, duration } = entrance(role, { reducedMotion: true });
      expect(from).toEqual({ opacity: 0, y: 0, scale: 1 });
      expect(duration).toBeLessThanOrEqual(0.25);
    }
  });
});

describe('staggerDelays', () => {
  const gaps = (delays: number[]) => delays.slice(1).map((d, i) => d - delays[i]);

  it('gives one delay per item, the first starting at once', () => {
    expect(staggerDelays(0, { reducedMotion: false })).toEqual([]);
    expect(staggerDelays(1, { reducedMotion: false })).toEqual([0]);
    expect(staggerDelays(4, { reducedMotion: false })).toHaveLength(4);
    expect(staggerDelays(4, { reducedMotion: false })[0]).toBe(0);
  });

  it('is never uniform: each gap is shorter than the one before', () => {
    const g = gaps(staggerDelays(5, { reducedMotion: false }));
    for (let i = 1; i < g.length; i++) expect(g[i]).toBeLessThan(g[i - 1]);
    for (const gap of g) expect(gap).toBeGreaterThan(0);
  });

  it('keeps every gap within a first-visit wave (30–150 ms)', () => {
    for (const gap of gaps(staggerDelays(6, { reducedMotion: false }))) {
      expect(gap).toBeGreaterThanOrEqual(0.03);
      expect(gap).toBeLessThanOrEqual(0.15);
    }
  });

  it('lets a long list arrive with its last staggered item, never waiting 20× a delay', () => {
    const delays = staggerDelays(20, { reducedMotion: false });
    expect(Math.max(...delays)).toBeLessThanOrEqual(0.4);
    expect(delays[19]).toBe(delays[5]);
  });

  it('with reduced motion, everything appears together', () => {
    expect(staggerDelays(4, { reducedMotion: true })).toEqual([0, 0, 0, 0]);
  });
});
