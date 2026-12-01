import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

// The Presentations catalogue is covered by tests/lib/showcase.test.ts (ADR 0001).
const index = readFileSync('src/pages/index.astro', 'utf-8');
const nav = readFileSync('src/components/Nav.astro', 'utf-8');

describe('18a — index.astro wiring', () => {
  it('imports Presentations component', () => {
    expect(index).toContain("import Presentations from");
  });
});

describe('18b — Nav link', () => {
  it('has a desktop nav link to #presentations', () => {
    expect(nav).toContain('href="#presentations"');
  });

  it('has the link text "Presentations"', () => {
    expect(nav).toContain('>Presentations<');
  });
});
