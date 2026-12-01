import { describe, expect, it } from 'vitest';
import { previewPlayback, type PreviewConditions } from '../../src/lib/showcase';

const ALL: PreviewConditions[] = [];
for (const onScreen of [true, false])
  for (const tabVisible of [true, false])
    for (const reducedMotion of [true, false])
      for (const hovered of [true, false]) ALL.push({ onScreen, tabVisible, reducedMotion, hovered });

const watching = { onScreen: true, tabVisible: true, reducedMotion: false };

describe('the preview playback rule', () => {
  it('runs a preview on screen in a visible tab', () => {
    expect(previewPlayback({ ...watching, hovered: false }).state).toBe('running');
  });

  it('runs faster when the card is hovered', () => {
    const normal = previewPlayback({ ...watching, hovered: false });
    const hovered = previewPlayback({ ...watching, hovered: true });
    expect(normal.state === 'running' && normal.rate).toBe(1);
    expect(hovered.state === 'running' && hovered.rate).toBeGreaterThan(1);
  });

  it('pauses off screen', () => {
    expect(previewPlayback({ ...watching, onScreen: false, hovered: false })).toEqual({ state: 'paused' });
    expect(previewPlayback({ ...watching, onScreen: false, hovered: true })).toEqual({ state: 'paused' });
  });

  it('pauses while the tab is hidden', () => {
    expect(previewPlayback({ ...watching, tabVisible: false, hovered: false })).toEqual({ state: 'paused' });
    expect(previewPlayback({ ...watching, tabVisible: false, hovered: true })).toEqual({ state: 'paused' });
  });

  it('always gives still with reduced motion, whatever else is true', () => {
    for (const conditions of ALL.filter((c) => c.reducedMotion)) {
      expect(previewPlayback(conditions)).toEqual({ state: 'still' });
    }
  });

  it('maps every combination of inputs to exactly one state', () => {
    const expected = (c: PreviewConditions) =>
      c.reducedMotion ? 'still' : !c.onScreen || !c.tabVisible ? 'paused' : 'running';
    expect(ALL).toHaveLength(16);
    for (const conditions of ALL) {
      const playback = previewPlayback(conditions);
      expect(playback.state).toBe(expected(conditions));
      if (playback.state === 'running') expect(playback.rate).toBe(conditions.hovered ? 3 : 1);
      else expect(playback).not.toHaveProperty('rate');
    }
  });
});
