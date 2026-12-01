import { describe, expect, it } from 'vitest';
import {
  CONSTELLATIONS,
  DAWN,
  NIGHT,
  POLARIS_DEC,
  ROTATION_SPEED,
  backgroundStars,
  paintSky,
  projectStar,
  createAmbiance,
  skyColor,
  starAlpha,
  type AmbianceEffects,
  type SkyCanvas,
} from '../../src/lib/flowstate/ambiance';

/**
 * Records every effect the controller asks for, and lets a test drive the
 * animation frame by frame the way gsap would.
 */
function spyEffects() {
  const calls: string[] = [];
  let pending: ((v: number) => void) | null = null;

  const effects: AmbianceEffects = {
    render: () => calls.push('render'),
    startRotation: () => calls.push('startRotation'),
    stopRotation: () => calls.push('stopRotation'),
    setSkyInteractive: (on) => calls.push(`setSkyInteractive:${on}`),
    animate: (from, to, onUpdate) => {
      calls.push(`animate:${from}->${to}`);
      pending = onUpdate;
    },
  };

  return {
    effects,
    calls,
    /** Play the in-flight animation through the given intermediate values. */
    play(...values: number[]) {
      if (!pending) throw new Error('no animation in flight');
      for (const v of values) pending(v);
    },
    get animating() {
      return pending !== null;
    },
  };
}

describe('skyColor', () => {
  it('is near-black at night', () => {
    expect(skyColor(NIGHT)).toBe('rgb(10, 10, 15)');
  });

  it('lightens toward dawn', () => {
    expect(skyColor(DAWN)).toBe('rgb(35, 30, 50)');
  });

  it('interpolates across the transition', () => {
    expect(skyColor(0.5)).toBe('rgb(23, 20, 33)');
  });
});

describe('starAlpha', () => {
  it('shows stars at full strength at night', () => {
    expect(starAlpha(NIGHT)).toBe(1);
  });

  it('fades stars at dawn', () => {
    expect(starAlpha(DAWN)).toBeCloseTo(0.6);
  });
});

describe('createAmbiance', () => {
  it('starts at night', () => {
    const spy = spyEffects();
    expect(createAmbiance(spy.effects).dawnAmount).toBe(NIGHT);
  });

  it('repaints on every frame of the transition into break', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);
    spy.calls.length = 0;

    ambiance.toBreak();
    expect(spy.calls).toContain('animate:0->1');

    spy.play(0.25, 0.5, 1);
    expect(spy.calls.filter((c) => c === 'render')).toHaveLength(3);
    expect(ambiance.dawnAmount).toBe(DAWN);
  });

  it('repaints on every frame of the transition back to focus', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);
    ambiance.toBreak({ animated: false });
    spy.calls.length = 0;

    ambiance.toFocus();
    expect(spy.calls).toContain('animate:1->0');

    spy.play(0.75, 0.5, 0);
    expect(spy.calls.filter((c) => c === 'render')).toHaveLength(3);
    expect(ambiance.dawnAmount).toBe(NIGHT);
  });

  it('stops auto-rotation on entering break and restarts it on returning to focus', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);

    ambiance.toBreak();
    expect(spy.calls).toContain('stopRotation');
    expect(spy.calls).not.toContain('startRotation');

    spy.calls.length = 0;
    ambiance.toFocus();
    expect(spy.calls).toContain('startRotation');
    expect(spy.calls).not.toContain('stopRotation');
  });

  it('hands pointer events to the sky in break and back to the page in focus', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);

    ambiance.toBreak();
    expect(spy.calls).toContain('setSkyInteractive:true');

    spy.calls.length = 0;
    ambiance.toFocus();
    expect(spy.calls).toContain('setSkyInteractive:false');
  });

  it('applies each mode immediately when not animated', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);

    ambiance.toBreak({ animated: false });
    expect(spy.animating).toBe(false);
    expect(ambiance.dawnAmount).toBe(DAWN);
    expect(spy.calls).toContain('render');

    spy.calls.length = 0;
    ambiance.toFocus({ animated: false });
    expect(spy.animating).toBe(false);
    expect(ambiance.dawnAmount).toBe(NIGHT);
    expect(spy.calls).toContain('render');
  });

  it('animates from wherever the sky currently is', () => {
    const spy = spyEffects();
    const ambiance = createAmbiance(spy.effects);

    ambiance.toBreak();
    spy.play(0.4);
    spy.calls.length = 0;

    ambiance.toFocus();
    expect(spy.calls).toContain('animate:0.4->0');
  });
});

describe('projectStar', () => {
  const view = { width: 400, height: 300, scale: 200, rotation: 0 };

  it('puts the pole the sky turns around at the centre of the view', () => {
    const p = projectStar(0, POLARIS_DEC, view)!;
    expect(p.px).toBeCloseTo(200);
    expect(p.py).toBeCloseTo(150);
  });

  it('leaves out stars too far from the pole to project', () => {
    expect(projectStar(0, 0, view)).toBeNull();
  });

  it('turns the sky with its rotation', () => {
    const turned = projectStar(1, 1.2, { ...view, rotation: 0.5 })!;
    const same = projectStar(0.5, 1.2, view)!;
    expect(turned.px).toBeCloseTo(same.px);
    expect(turned.py).toBeCloseTo(same.py);
    expect(turned.px).not.toBeCloseTo(projectStar(1, 1.2, view)!.px);
  });

  it('spreads the sky further with a larger scale', () => {
    const near = projectStar(1, 1.2, view)!;
    const far = projectStar(1, 1.2, { ...view, scale: 400 })!;
    expect(Math.hypot(far.px - 200, far.py - 150)).toBeCloseTo(2 * Math.hypot(near.px - 200, near.py - 150));
  });
});

describe('the sky', () => {
  it('is drawn with real northern constellations, each star joined by valid lines', () => {
    const names = CONSTELLATIONS.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['Ursa Major', 'Ursa Minor', 'Orion', 'Cassiopeia']));
    for (const c of CONSTELLATIONS) {
      for (const [from, to] of c.lines) {
        expect(c.stars[from]).toBeDefined();
        expect(c.stars[to]).toBeDefined();
      }
    }
  });

  it('drifts very slowly on its own: slower than 0.00005 radians a millisecond', () => {
    expect(ROTATION_SPEED).toBeGreaterThan(0);
    expect(ROTATION_SPEED).toBeLessThan(0.00005);
  });
});

describe('backgroundStars', () => {
  it('scatters 400 faint stars over the northern sky', () => {
    let draw = 0;
    const stars = backgroundStars(() => (draw++ % 10) / 10);
    expect(stars).toHaveLength(400);
    for (const s of stars) {
      expect(s.dec).toBeGreaterThanOrEqual(0);
      expect(s.dec).toBeLessThanOrEqual(Math.PI / 2);
      expect(s.a).toBeLessThanOrEqual(0.8);
    }
  });

  it('draws the smallest, faintest star from a random source of zero', () => {
    expect(backgroundStars(() => 0)[0]).toEqual({ ra: 0, dec: 0, r: 0.3, a: 0.2 });
  });
});

/** A canvas that records what was painted: fills (with their style) and strokes. */
function recordingCanvas() {
  const fills: { style: string; arc?: [number, number, number] }[] = [];
  const rects: { style: string; rect: number[] }[] = [];
  const strokes: string[] = [];
  let arc: [number, number, number] | undefined;
  const canvas: SkyCanvas = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    fillRect: (...rect) => rects.push({ style: canvas.fillStyle as string, rect }),
    beginPath: () => (arc = undefined),
    arc: (x, y, r) => (arc = [x, y, r]),
    fill: () => fills.push({ style: canvas.fillStyle as string, arc }),
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => strokes.push(canvas.strokeStyle as string),
  };
  return { canvas, fills, rects, strokes };
}

describe('paintSky', () => {
  const view = { width: 400, height: 300, scale: 200, rotation: 0 };

  it('covers the canvas in the sky colour before any star', () => {
    const { canvas, rects } = recordingCanvas();
    paintSky(canvas, view, NIGHT, []);
    expect(rects).toEqual([{ style: 'rgb(10, 10, 15)', rect: [0, 0, 400, 300] }]);
  });

  it('draws the constellations, fainter at dawn', () => {
    const night = recordingCanvas();
    paintSky(night.canvas, view, NIGHT, []);
    expect(night.fills.length).toBeGreaterThan(5);
    expect(night.fills.every((f) => f.style === 'rgba(255, 255, 255, 1)')).toBe(true);
    expect(night.strokes.length).toBeGreaterThan(5);
    expect(night.strokes.every((s) => s === 'rgba(255, 255, 255, 0.15)')).toBe(true);

    const dawn = recordingCanvas();
    paintSky(dawn.canvas, view, DAWN, []);
    expect(dawn.fills.every((f) => f.style === 'rgba(255, 255, 255, 0.6)')).toBe(true);
  });

  it('draws each background star where it projects, at its own size and faintness', () => {
    const { canvas, fills } = recordingCanvas();
    paintSky(canvas, view, DAWN, [{ ra: 0, dec: POLARIS_DEC, r: 1.1, a: 0.5 }]);
    const [first] = fills;
    expect(first.style).toBe('rgba(255, 255, 255, 0.3)');
    expect(first.arc![0]).toBeCloseTo(200);
    expect(first.arc![1]).toBeCloseTo(150);
    expect(first.arc![2]).toBe(1.1);
  });

  it('skips stars that do not project', () => {
    const { canvas, fills } = recordingCanvas();
    const without = recordingCanvas();
    paintSky(canvas, view, NIGHT, [{ ra: 0, dec: 0, r: 1, a: 1 }]);
    paintSky(without.canvas, view, NIGHT, []);
    expect(fills).toHaveLength(without.fills.length);
  });
});
