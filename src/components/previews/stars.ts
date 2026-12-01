/**
 * The Flowstate Timer preview: the timer's night sky drifting on a canvas, with
 * a decorative ring timer counting down in the middle and looping.
 *
 * The sky is the Ambiance module's own: its constellations, background stars,
 * projection and painting (`paintSky`), at its own drift speed sped up so the
 * drift shows in a small card. The digits use the Session module's `formatTime`.
 */
import { NIGHT, ROTATION_SPEED, backgroundStars, paintSky } from '../../lib/flowstate/ambiance';
import { formatTime } from '../../lib/timer/session';
import type { MountPreview } from './driver';
import { ACCENT, DISPLAY_FONT, displayFontReady, fitCanvas, rafLoop } from './frame';

/** The sky drifts this many times faster than on the timer page, so a card shows it moving. */
const DRIFT = 5;
/** The decorative countdown: a 25-minute focus session shown in 20 seconds, then again. */
const COUNTDOWN_SECONDS = 25 * 60;
const LOOP_MS = 20_000;
/** Pixels per sky unit, as a fraction of the canvas height: enough sky to show a few constellations. */
const SKY_SCALE = 0.9;
/** Where the still frame (reduced motion) holds the sky and the ring. */
const STILL_ROTATION = 2.4;
const STILL_PROGRESS = 0.3;

const TRACK = 'rgba(255, 255, 255, 0.1)';
/** The weight the digits are drawn in. */
const DIGIT_WEIGHT = 700;

const mountStars: MountPreview = (area) => {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  area.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const background = backgroundStars(Math.random);

  let width = 0;
  let height = 0;
  function resize() {
    const fit = fitCanvas(canvas, area);
    ({ width, height } = fit);
    ctx.setTransform(fit.dpr, 0, 0, fit.dpr, 0, 0);
  }
  resize();

  let rotation = STILL_ROTATION;
  /** How far through the countdown loop, 0 (full) to 1 (done). */
  let progress = STILL_PROGRESS;
  /** Whether anything has asked to be shown (running or still). */
  let drawn = false;
  // Nothing is drawn until the display face is in, so the digits never sit in the fallback
  // face; if something was asked for meanwhile, it is drawn the moment the face arrives.
  let fontReady = false;
  void displayFontReady(DIGIT_WEIGHT).then(() => {
    fontReady = true;
    if (drawn) draw();
  });

  function draw() {
    if (!fontReady || width === 0 || height === 0) return;
    paintSky(ctx, { width, height, scale: height * SKY_SCALE, rotation }, NIGHT, background);

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.3;
    ctx.lineWidth = Math.max(2, radius * 0.06);
    ctx.lineCap = 'round';
    ctx.strokeStyle = TRACK;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    const remaining = 1 - progress;
    if (remaining > 0) {
      ctx.strokeStyle = ACCENT;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + remaining * Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = `${DIGIT_WEIGHT} ${Math.round(radius * 0.4)}px ${DISPLAY_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatTime(Math.ceil(remaining * COUNTDOWN_SECONDS)), cx, cy);
  }

  new ResizeObserver(() => {
    resize();
    if (drawn) draw();
  }).observe(area);

  const loop = rafLoop((ms, rate) => {
    const dt = ms * rate;
    rotation += ROTATION_SPEED * DRIFT * dt;
    progress = (progress + dt / LOOP_MS) % 1;
    draw();
  });

  return {
    start(rate) {
      if (!drawn) {
        draw();
        drawn = true;
      }
      loop.start(rate);
    },
    pause: loop.stop,
    still() {
      loop.stop();
      rotation = STILL_ROTATION;
      progress = STILL_PROGRESS;
      draw();
      drawn = true;
    },
  };
};

export default mountStars;
