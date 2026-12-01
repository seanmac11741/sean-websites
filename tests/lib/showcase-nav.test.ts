import { describe, expect, it } from 'vitest';
import { NAV_LINKS } from '../../src/lib/showcase';

describe('the nav links every page shares', () => {
  it('lists About, Presentations, Tools, Contact and Blog, in that order', () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual(['About', 'Presentations', 'Tools', 'Contact', 'Blog']);
  });

  it('points Tools at the homepage Tools section, so it works from /blog and the tool pages', () => {
    expect(NAV_LINKS.find((l) => l.label === 'Tools')?.href).toBe('/#tools');
  });

  it('roots every link at /, never a bare #anchor that only the homepage can resolve', () => {
    expect(NAV_LINKS.map((l) => l.href)).toEqual(['/#about', '/#presentations', '/#tools', '/#contact', '/blog']);
  });
});
