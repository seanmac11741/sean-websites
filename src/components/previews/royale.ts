/**
 * The RPS Royale preview: a tiny real match on a canvas.
 *
 * Every decision comes from the Arena module, seeded with a small Lineup on a
 * card-sized board; every frame of art comes from the production sprite sheet,
 * at the rectangle `fighterFrame` (Arena state joined to the Sheet module's
 * grid) picks. This file only steps the Arena, draws what it reports, and seeds
 * a new round once a Champion has had a moment to celebrate.
 */
import { SHOCKWAVE_SECONDS, createArena, type Arena, type Duel } from '../../lib/rps-royale/arena';
import { fighterFrame } from '../../lib/rps-royale/fighter-frame';
import type { Lineup } from '../../lib/rps-royale/lineup';
import { BASELINE_FRACTION, SHEET_PATH } from '../../lib/rps-royale/sprites';
import type { MountPreview } from './driver';

/** The board, in Arena pixels: the card's 4:3, scaled to fit whatever the card's size. */
const BOARD = { width: 320, height: 240 };
/** A tiny Lineup for a card: five of each. */
const LINEUP: Lineup = { rock: 5, paper: 5, scissors: 5 };
/** Small enough that a card's board reads as a crowd. */
const MAX_FIGHTER_SIZE = 52;
/** How long a Champion celebrates before the next round, in round seconds. */
const CELEBRATION = 2.5;
/** Round seconds already played when a still frame is drawn, so it shows the fight under way. */
const STILL_AT = 6;
/** The largest step the Arena takes; longer frames are split into steps this size. */
const STEP = 1 / 30;
/** The accent, for the ring an Upset sends out. */
const ACCENT = '129, 140, 248';

const newRound = (): Arena =>
  createArena({ ...BOARD, lineup: LINEUP, maxFighterSize: MAX_FIGHTER_SIZE, random: Math.random });

const mountRoyale: MountPreview = (area) => {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  area.append(canvas);
  const ctx = canvas.getContext('2d')!;

  const sheet = new Image();
  sheet.src = SHEET_PATH;

  let arena = newRound();
  let celebrated = 0;

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(area.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(area.clientHeight * dpr));
  }
  fit();

  /** Plays `seconds` of round time, seeding a new round once a Champion has celebrated. */
  function advance(seconds: number) {
    for (let left = seconds; left > 0; left -= STEP) {
      arena.step(Math.min(STEP, left));
      if (arena.champion !== null && (celebrated += Math.min(STEP, left)) >= CELEBRATION) {
        arena = newRound();
        celebrated = 0;
      }
    }
  }

  function draw() {
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    if (!sheet.complete || sheet.naturalWidth === 0) return;

    const scale = Math.min(width / arena.width, height / arena.height);
    const ox = (width - arena.width * scale) / 2;
    const oy = (height - arena.height * scale) / 2;
    const size = arena.fighterSize * scale;

    for (const wave of arena.shockwaves) {
      const t = wave.elapsed / SHOCKWAVE_SECONDS;
      ctx.strokeStyle = `rgba(${ACCENT}, ${Math.max(0, 0.6 * (1 - t))})`;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(ox + wave.x * scale, oy + wave.y * scale, wave.radius * t * scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    const duelOf = new Map<number, Duel>();
    for (const duel of arena.duels) duelOf.set(duel.winner, duel).set(duel.loser, duel);

    // Back to front, so a Fighter lower on the board stands in front.
    for (const f of [...arena.fighters].sort((a, b) => a.y - b.y)) {
      const rect = fighterFrame(f, duelOf.get(f.id));
      ctx.save();
      ctx.translate(ox + f.x * scale, oy + f.y * scale);
      ctx.scale(f.facing, 1);
      ctx.drawImage(sheet, rect.sx, rect.sy, rect.sw, rect.sh, -size / 2, -size * BASELINE_FRACTION, size, size);
      ctx.restore();
    }
  }

  let rate = 1;
  let frame = 0;
  let last = 0;
  let still = false;

  function tick(now: number) {
    // A long gap (a dropped frame, a slow device) is capped rather than played in one lurch.
    advance(Math.min((now - last) / 1000, 0.1) * rate);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  // The sheet may arrive after the first call; a still frame waits for it.
  sheet.addEventListener('load', () => {
    if (still) draw();
  });
  new ResizeObserver(() => {
    fit();
    draw();
  }).observe(area);

  return {
    start(next) {
      rate = next;
      still = false;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    pause: stop,
    still() {
      stop();
      still = true;
      arena = newRound();
      celebrated = 0;
      advance(STILL_AT);
      draw();
    },
  };
};

export default mountRoyale;
