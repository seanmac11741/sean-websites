import { describe, expect, it } from 'vitest';
import { groupEntrance, heroEntrance, maskEntrance, wipeEntrance } from '../../src/lib/motion';

describe('groupEntrance', () => {
  it('starts the group at its offset and staggers the rest after it, in reading order', () => {
    const { delays } = groupEntrance('support', 3, { reducedMotion: false, offset: 0.35 });
    expect(delays[0]).toBeCloseTo(0.35);
    expect(delays[1]).toBeGreaterThan(delays[0]);
    expect(delays[2]).toBeGreaterThan(delays[1]);
    // The first gap of the wave is 120 ms.
    expect(delays[1] - delays[0]).toBeCloseTo(0.12);
  });

  it("enters each element the way its role does: from a slight offset and scale plus opacity", () => {
    const lead = groupEntrance('lead', 1, { reducedMotion: false });
    expect(lead.from).toEqual({ opacity: 0, y: 24, scale: 0.97 });
    expect(lead.duration).toBe(0.6);
    expect(lead.delays).toEqual([0]);
  });

  it('with reduced motion, fades everything together at once, ignoring the offset', () => {
    const group = groupEntrance('lead', 3, { reducedMotion: true, offset: 0.35 });
    expect(group.from).toEqual({ opacity: 0, y: 0, scale: 1 });
    expect(group.delays).toEqual([0, 0, 0]);
  });
});

describe('wipeEntrance', () => {
  it('opens an image left to right from a slight zoom, on the strong ease-in-out, within entrance timing', () => {
    const wipe = wipeEntrance({ reducedMotion: false });
    expect(wipe.from).toEqual({ clipPath: 'inset(0% 100% 0% 0%)', scale: 1.04 });
    expect(wipe.ease).toEqual([0.77, 0, 0.175, 1]);
    expect(wipe.duration).toBeGreaterThanOrEqual(0.3);
    expect(wipe.duration).toBeLessThanOrEqual(0.7);
  });

  it('with reduced motion, only fades, quickly', () => {
    const wipe = wipeEntrance({ reducedMotion: true });
    expect(wipe.from).toEqual({ opacity: 0 });
    expect(wipe.duration).toBeLessThanOrEqual(0.25);
  });
});

describe('heroEntrance', () => {
  it('waits a beat, raises the name with the photo just behind it, then the supporting wave', () => {
    const hero = heroEntrance(3, { reducedMotion: false });
    expect(hero.delay).toBeCloseTo(0.1);
    expect(hero.name).toEqual(maskEntrance('hero', { reducedMotion: false }));
    expect(hero.photo.delays).toEqual([expect.closeTo(0.1)]);
    expect(hero.photo.from.y).toBeGreaterThan(0);
    expect(hero.support.delays).toHaveLength(3);
    expect(hero.support.delays[0]).toBeCloseTo(0.35);
    // The wave starts while the name is still rising: overlap, not a queue.
    expect(hero.support.delays[0]).toBeLessThan(hero.name.duration);
  });

  it('with reduced motion, fades the name, photo and supporting content together, at once', () => {
    const hero = heroEntrance(3, { reducedMotion: true });
    expect(hero.delay).toBe(0);
    expect(hero.name.from).toEqual({ yPercent: 0, opacity: 0, scale: 1 });
    expect(hero.photo.delays).toEqual([0]);
    expect(hero.support.delays).toEqual([0, 0, 0]);
    expect(hero.support.from).toEqual({ opacity: 0, y: 0, scale: 1 });
  });
});

describe('maskEntrance', () => {
  it('rises from fully below its mask, invisible and slightly small: never from nothing', () => {
    for (const kind of ['heading', 'hero'] as const) {
      const { from } = maskEntrance(kind, { reducedMotion: false });
      expect(from.yPercent).toBeGreaterThanOrEqual(100);
      expect(from.opacity).toBe(0);
      expect(from.scale).toBeGreaterThanOrEqual(0.95);
      expect(from.scale).toBeLessThan(1);
    }
  });

  it('gives the hero name, once per visit, a longer rise than a section heading', () => {
    expect(maskEntrance('heading', { reducedMotion: false }).duration).toBe(0.6);
    expect(maskEntrance('hero', { reducedMotion: false }).duration).toBe(0.8);
  });

  it('with reduced motion, only fades, quickly', () => {
    for (const kind of ['heading', 'hero'] as const) {
      const { from, duration } = maskEntrance(kind, { reducedMotion: true });
      expect(from).toEqual({ yPercent: 0, opacity: 0, scale: 1 });
      expect(duration).toBeLessThanOrEqual(0.25);
    }
  });
});
