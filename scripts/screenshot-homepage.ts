/**
 * Captures full-page screenshots of the homepage at desktop and mobile widths,
 * for before/after comparisons of the visual-overhaul prototype.
 *
 *   bunx playwright install chromium     # once: the headless browser Playwright drives
 *   bun run build && bun run preview     # in one shell (serves localhost:4321)
 *   bun scripts/screenshot-homepage.ts <out-dir> <label> [url]
 *
 * Writes <out-dir>/<label>-desktop.png (1440 wide) and <label>-mobile.png
 * (390 wide). Not part of `bun run test` or CI.
 *
 * Captures with normal motion, as a visitor sees the page: it walks down the page
 * slowly enough for every scroll-triggered entrance to fire, returns to the top,
 * then waits for the entrances to settle before shooting.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [outDir, label, url = 'http://localhost:4321/'] = process.argv.slice(2);
if (!outDir || !label) {
  console.error('usage: bun scripts/screenshot-homepage.ts <out-dir> <label> [url]');
  process.exit(1);
}

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false },
  { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true },
] as const;

/** Time on each scroll stop: long enough for a ScrollTrigger to fire and its entrance to start. */
const SCROLL_PAUSE_MS = 400;
/** After the walk: longer than the slowest entrance (the hero's, about 1.3 s) plus its stagger. */
const SETTLE_MS = 3000;

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  for (const { name, width, height, deviceScaleFactor, isMobile } of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      isMobile,
      hasTouch: isMobile,
      reducedMotion: 'no-preference',
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Walk the page so every scroll-triggered entrance fires, then return to the top.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= total; y += height / 2) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(SCROLL_PAUSE_MS);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(SETTLE_MS);
    const file = join(outDir, `${label}-${name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`wrote ${file}`);
    await page.close();
  }
} finally {
  await browser.close();
}
