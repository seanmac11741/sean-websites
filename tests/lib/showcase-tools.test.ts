import { describe, expect, it } from 'vitest';
import { PREVIEW_KINDS, TOOLS } from '../../src/lib/showcase';

describe('the tools catalogue the Tools section and /tools render', () => {
  it('lists Flowstate Timer, RPS Royale and Speed Cubing', () => {
    expect(TOOLS.map((t) => t.name)).toEqual(['Flowstate Timer', 'RPS Royale', 'Speed Cubing']);
  });

  it('gives every tool a unique href under /tools/', () => {
    const hrefs = TOOLS.map((t) => t.href);
    expect(new Set(hrefs).size).toBe(TOOLS.length);
    for (const href of hrefs) expect(href).toMatch(/^\/tools\/[a-z0-9-]+$/);
  });

  it('gives every tool a one-line description', () => {
    for (const tool of TOOLS) {
      expect(tool.description.trim().length).toBeGreaterThan(0);
      expect(tool.description).not.toContain('\n');
    }
  });

  it('gives every tool a known preview kind, each tool its own', () => {
    expect([...PREVIEW_KINDS].sort()).toEqual(['cube', 'royale', 'stars']);
    const byHref = Object.fromEntries(TOOLS.map((t) => [t.href, t.preview]));
    expect(byHref).toEqual({
      '/tools/flowstate-timer': 'stars',
      '/tools/rps-royale': 'royale',
      '/tools/speed-cubing': 'cube',
    });
  });
});
