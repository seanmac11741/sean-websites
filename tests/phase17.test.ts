import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

// The Skills section is gone (#58); the Tools catalogue that replaced it is
// covered by tests/lib/showcase-tools.test.ts (ADR 0001).
const pkg = readFileSync('package.json', 'utf-8');

describe('17e — simple-icons removed', () => {
  it('does not have simple-icons in package.json', () => {
    expect(pkg).not.toContain('simple-icons');
  });
});
