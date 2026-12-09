import { describe, expect, it } from 'vitest';
import postcss, { type AtRule, type Rule } from 'postcss';
import { hasEntered, INTRO, revealStyles, reveal, REVEAL_KINDS, VISIBLE, type RevealConditions } from '../../src/lib/reveal';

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

it('a heading slides itself up, watching its clipping parent; an item group moves its children and holds late arrivals', () => {
  const heading = reveal({ kind: 'heading', alreadyShown: false, reducedMotion: false });
  const items = reveal({ kind: 'items', alreadyShown: false, reducedMotion: false });
  if (heading.action !== 'on-enter' || items.action !== 'on-enter') throw new Error('expected on-enter');
  expect([heading.animate, heading.watch, heading.holdArrivals]).toEqual(['self', 'parent', false]);
  expect([items.animate, items.watch, items.holdArrivals]).toEqual(['children', 'self', true]);
});

describe('when a waiting element has entered view', () => {
  const viewportHeight = 1000; // enterAt 0.2: the line is 800 px down

  it('not while its top is still below the line', () => {
    expect(hasEntered({ top: 900, viewportHeight, atPageBottom: false })).toBe(false);
  });

  it('once its top passes the line', () => {
    expect(hasEntered({ top: 799, viewportHeight, atPageBottom: false })).toBe(true);
  });

  it('once the page is scrolled to the bottom, even if its top can never reach the line', () => {
    expect(hasEntered({ top: 950, viewportHeight, atPageBottom: true })).toBe(true);
  });
});

describe('the intro', () => {
  it('starts each step after the one before', () => {
    expect(INTRO.delays.length).toBeGreaterThanOrEqual(5); // the Hero uses steps 0–4
    for (let i = 1; i < INTRO.delays.length; i++) expect(INTRO.delays[i]).toBeGreaterThan(INTRO.delays[i - 1]);
    expect(INTRO.delays[0]).toBeGreaterThanOrEqual(0);
  });

  it('starts hidden and ends visible, as authored', () => {
    expect(INTRO.from.opacity).toBe(0);
    expect(INTRO.end).toEqual(VISIBLE);
  });
});

describe('the reveal styles', () => {
  const root = postcss.parse(revealStyles());
  const declsFor = (selector: string, inMedia = false) => {
    const found: Record<string, string> = {};
    root.walkRules((rule: Rule) => {
      const media = (rule.parent as AtRule | undefined)?.type === 'atrule';
      if (rule.selector === selector && media === inMedia) rule.walkDecls((d) => {
          found[d.prop] = d.value;
        });
    });
    return found;
  };
  const INTRO_SEL = '[data-reveal="intro"]';
  const stepSel = (n: number) => `${INTRO_SEL}[data-reveal-step="${n}"]`;

  it('delay each intro step by its place in the intro', () => {
    INTRO.delays.forEach((delay, step) => expect(parseFloat(declsFor(stepSel(step))['animation-delay'])).toBeCloseTo(delay));
  });

  it('keep the hidden start only before the animation, so the element ends as authored', () => {
    const animation = declsFor(INTRO_SEL).animation.split(/\s+/);
    expect(animation).toContain('backwards');
    expect(animation).not.toContain('forwards');
    expect(animation).not.toContain('both');
    const end: Record<string, string> = {};
    root.walkAtRules('keyframes', (k) => k.walkRules('to', (r) => r.walkDecls((d) => {
          end[d.prop] = d.value;
        })));
    expect(end).toEqual({ opacity: '1', transform: 'none' });
  });

  it('hold nothing back under reduced motion', () => {
    let disabled = false;
    root.walkAtRules('media', (m) => {
      if (!/prefers-reduced-motion:\s*reduce/.test(m.params)) return;
      m.walkRules(INTRO_SEL, (r) => r.walkDecls('animation', (d) => {
          disabled ||= d.value === 'none';
        }));
    });
    expect(disabled).toBe(true);
  });

  it('define the site easing curves once, as custom properties', () => {
    const vars = declsFor(':root');
    expect(vars['--ease-soft']).toMatch(/^cubic-bezier\(/);
    expect(vars['--ease-heading']).toMatch(/^cubic-bezier\(/);
  });
});
