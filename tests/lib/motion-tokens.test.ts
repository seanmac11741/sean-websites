/**
 * The motion tokens live twice: as CSS custom properties in `src/styles/global.css` (for
 * transitions) and as numbers in `src/lib/motion/tokens.ts` (for GSAP). The stylesheet's
 * token values are the artifact here (ADR 0001), so this reads them and checks the two agree.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DURATION, EASE } from '../../src/lib/motion';

const css = readFileSync('src/styles/global.css', 'utf-8');

/** The custom properties declared directly in the first block opened by `selector`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`no ${selector} block in global.css`);
  const body = css.slice(start, css.indexOf('\n}', start));
  const tokens: Record<string, string> = {};
  for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[name] = value.trim();
  return tokens;
}

const theme = block('@theme');
const root = block(':root');

const curve = (value: string) => {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value);
  if (!match) throw new Error(`not a cubic-bezier: ${value}`);
  return match[1].split(',').map(Number);
};
const seconds = (value: string) => {
  const match = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(value);
  if (!match) throw new Error(`not a duration: ${value}`);
  return match[2] === 'ms' ? Number(match[1]) / 1000 : Number(match[1]);
};

describe('motion tokens: CSS and GSAP use the same numbers', () => {
  it('the strong ease-out is the same curve in both', () => {
    expect(curve(theme['--ease-out-strong'])).toEqual([...EASE.out]);
  });

  it('the strong ease-in-out is the same curve in both', () => {
    expect(curve(theme['--ease-in-out-strong'])).toEqual([...EASE.inOut]);
  });

  it('UI transitions last the same in both, including Tailwind’s default transition duration', () => {
    expect(seconds(root['--duration-ui'])).toBe(DURATION.ui);
    expect(seconds(theme['--default-transition-duration'])).toBe(DURATION.ui);
  });

  it('press feedback (CSS only) is quicker than a UI transition, and every CSS duration stays at 300ms or under', () => {
    expect(seconds(root['--duration-press'])).toBeLessThan(DURATION.ui);
    for (const [name, value] of Object.entries(root)) {
      if (name.startsWith('--duration-')) expect(seconds(value), name).toBeLessThanOrEqual(0.3);
    }
  });
});
