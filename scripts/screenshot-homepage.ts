/**
 * Captures full-page screenshots of the homepage at desktop and mobile widths,
 * for before/after comparisons of the visual-overhaul prototype.
 *
 *   bun run build && bun run preview   # in one shell (serves localhost:4321)
 *   bun scripts/screenshot-homepage.ts <out-dir> <label> [url]
 *
 * Writes <out-dir>/<label>-desktop.png (1440 wide) and <label>-mobile.png
 * (390 wide). Not part of `bun run test` or CI.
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

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  for (const { name, width, height, deviceScaleFactor, isMobile } of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      isMobile,
      hasTouch: isMobile,
      // Scroll reveals and the typewriter would otherwise leave sections mid-animation.
      reducedMotion: 'reduce',
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    // Walk the page so every scroll-triggered reveal fires, then return to the top.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += height / 2) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    // Long enough for the hero entrance timeline to finish.
    await page.waitForTimeout(3500);
    const file = join(outDir, `${label}-${name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`wrote ${file}`);
    await page.close();
  }
} finally {
  await browser.close();
}
