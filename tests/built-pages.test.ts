// Reads the built site in dist/: built HTML and JS are the finished product, not source,
// so reading them is allowed under docs/adr/0001-tests-assert-behaviour-not-source-text.md.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { dirname, join, posix } from 'path';
import { INTRO } from '../src/lib/reveal';

const DIST = 'dist';
const FORBIDDEN = /firebase|googletagmanager/i;

function htmlPages(dir = DIST): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlPages(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

/** The page's route, e.g. dist/tools/rps-royale/index.html -> /tools/rps-royale */
function route(page: string): string {
  const path = '/' + page.slice(DIST.length + 1).replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  return path === '/' ? path : path.replace(/\/$/, '');
}

const isAdminRoute = (r: string) => r === '/admin' || r.startsWith('/admin/');

/** Specifiers a script imports statically (`import x from "./a.js"`, `import "./a.js"`, `export … from`). */
function staticImports(code: string): string[] {
  const found: string[] = [];
  for (const m of code.matchAll(/(?:\bimport|\bexport)\s*(?:[\w*{}\s,$]+?\s*from\s*)?["']([^"']+\.js)["']/g)) {
    found.push(m[1]);
  }
  return found;
}

/** Specifiers a script imports dynamically (`import("./a.js")`). */
function dynamicImports(code: string): string[] {
  return [...code.matchAll(/\bimport\(\s*["']([^"']+\.js)["']\s*\)/g)].map((m) => m[1]);
}

/** Drops dynamic imports and Vite's preload dependency lists, which are only fetched on demand. */
function withoutDeferredLoads(code: string): string {
  return code
    .replace(/\bimport\(\s*["'][^"']+["']\s*\)/g, 'import()')
    .replace(/\[\s*(?:["'][^"']*\.(?:js|css)["']\s*,?\s*)+\]/g, '[]');
}

function resolve(from: string, spec: string): string {
  if (spec.startsWith('/')) return join(DIST, spec);
  return posix.normalize(posix.join(dirname(from), spec));
}

/** Every script a page runs at load (src and inline module scripts, plus their static imports). */
function loadedCode(page: string, followDynamic = false): { file: string; code: string }[] {
  const html = readFileSync(page, 'utf-8');
  const out: { file: string; code: string }[] = [{ file: page, code: html }];
  const queue: { from: string; spec: string }[] = [];
  const pageUrlFile = join(DIST, 'index.html');

  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const src = m[1].match(/\bsrc=["']([^"']+)["']/)?.[1];
    if (src) {
      if (/^https?:/.test(src)) out.push({ file: src, code: src });
      else queue.push({ from: pageUrlFile, spec: src });
    } else {
      const code = followDynamic ? m[2] : withoutDeferredLoads(m[2]);
      out.push({ file: `${page} (inline)`, code });
      for (const spec of staticImports(m[2])) queue.push({ from: pageUrlFile, spec });
      if (followDynamic) for (const spec of dynamicImports(m[2])) queue.push({ from: pageUrlFile, spec });
    }
  }

  const seen = new Set<string>();
  while (queue.length) {
    const { from, spec } = queue.shift()!;
    const file = resolve(from, spec);
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    const raw = readFileSync(file, 'utf-8');
    out.push({ file, code: followDynamic ? raw : withoutDeferredLoads(raw) });
    for (const s of staticImports(raw)) queue.push({ from: file, spec: s });
    if (followDynamic) for (const s of dynamicImports(raw)) queue.push({ from: file, spec: s });
  }
  return out;
}

describe('built pages', () => {
  if (!existsSync(DIST)) {
    it('needs the built site', () => {
      throw new Error('dist/ is missing: run `bun run build` first, then `bun run test`.');
    });
    return;
  }

  const pages = htmlPages().map((file) => ({ file, route: route(file) }));
  const publicPages = pages.filter((p) => !isAdminRoute(p.route));

  it('include every public page', () => {
    const routes = publicPages.map((p) => p.route);
    for (const r of ['/', '/tools', '/tools/flowstate-timer', '/tools/rps-royale', '/tools/speed-cubing', '/blog']) {
      expect(routes).toContain(r);
    }
    expect(routes.some((r) => r.startsWith('/blog/'))).toBe(true);
  });

  it.each(publicPages.map((p) => [p.route, p.file]))(
    'public page %s loads no Firebase or Google tag code',
    (_route, file) => {
      const offenders = loadedCode(file)
        .filter(({ code }) => FORBIDDEN.test(code))
        .map(({ file }) => file);
      expect(offenders).toEqual([]);
    },
  );

  it('every intro step a page uses has its own place in the intro', () => {
    for (const { file } of publicPages) {
      const html = readFileSync(file, 'utf-8');
      for (const [, step] of html.matchAll(/data-reveal-step="(\d+)"/g)) expect(Number(step)).toBeLessThan(INTRO.delays.length);
    }
  });

  // Every homepage section reveals through the Reveal driver, so the homepage needs no GSAP
  // (and no ScrollTrigger) at all. GSAP's core names ScrollTrigger, so matching `gsap` covers both.
  const GSAP = /ScrollTrigger|GreenSock|gsap/;

  it('the homepage loads no GSAP or ScrollTrigger, even later', () => {
    const home = pages.find((p) => p.route === '/')!;
    const offenders = loadedCode(home.file, true)
      .filter(({ code }) => GSAP.test(code))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it('a page that animates with GSAP does load it (so the check above can see it)', () => {
    const royale = pages.find((p) => p.route === '/tools/rps-royale')!;
    expect(loadedCode(royale.file).some(({ code }) => GSAP.test(code))).toBe(true);
  });

  it('the admin pages do reach Firebase (so the check above can see it)', () => {
    const admin = pages.find((p) => p.route === '/admin');
    expect(admin).toBeDefined();
    const reaches = loadedCode(admin!.file, true).some(({ code }) => /firebase/i.test(code));
    expect(reaches).toBe(true);
  });
});
