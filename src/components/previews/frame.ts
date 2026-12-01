/**
 * What every live preview needs to animate and draw: one requestAnimationFrame
 * loop with a playback rate, canvas sizing for the device's pixel ratio, and
 * the site's colour tokens.
 */

export interface RafLoop {
  /**
   * Runs the loop at `rate` times normal speed. Called while already running,
   * it only changes the rate, so a hover never starts a second loop.
   */
  start(rate: number): void;
  /** Stops the loop; `start` picks up from the next frame without a jump. */
  stop(): void;
}

/**
 * A requestAnimationFrame loop calling `tick` once a frame with the real
 * milliseconds since the last frame (never negative) and the current rate.
 */
export function rafLoop(tick: (ms: number, rate: number) => void): RafLoop {
  let rate = 1;
  let frame = 0;
  let last = 0;

  const loop = (now: number) => {
    const ms = Math.max(0, now - last);
    last = now;
    tick(ms, rate);
    frame = requestAnimationFrame(loop);
  };

  return {
    start(next) {
      rate = next;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

/**
 * Sizes `canvas`'s backing store to `area` at the device's pixel ratio and
 * returns the area's size in CSS pixels along with that ratio.
 */
export function fitCanvas(canvas: HTMLCanvasElement, area: HTMLElement): { width: number; height: number; dpr: number } {
  const dpr = window.devicePixelRatio || 1;
  const width = area.clientWidth;
  const height = area.clientHeight;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return { width, height, dpr };
}

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** The site's accent (`--color-accent` in `src/styles/global.css`). */
export const ACCENT = token('--color-accent');
/** The site's background (`--color-dark`), which is also the cube's body. */
export const DARK = token('--color-dark');
/** The display font stack (`--font-display`), for text a preview draws on its canvas. */
export const DISPLAY_FONT = token('--font-display') || 'sans-serif';

/**
 * Resolves once the display face has loaded at `weight` (or failed to), so canvas text is
 * never drawn in the fallback face and left there. Never rejects.
 */
export function displayFontReady(weight: number): Promise<void> {
  if (!('fonts' in document)) return Promise.resolve();
  return document.fonts.load(`${weight} 16px ${DISPLAY_FONT}`).then(
    () => undefined,
    () => undefined,
  );
}
